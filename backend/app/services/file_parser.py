import io
import json
import logging
import re
import zipfile
import xml.etree.ElementTree as ET
from typing import Any, Dict, Optional

logger = logging.getLogger("debrief.file_parser")

SUPPORTED_EXTENSIONS = {"pdf", "docx", "txt", "md", "json", "text", "markdown"}


def parse_uploaded_file(filename: str, file_bytes: bytes) -> Dict[str, Any]:
    """
    Parse an uploaded file and return extracted text plus optional interview metadata.
    Supports PDF, DOCX, TXT, MD, and JSON transcript formats.
    """
    ext = (filename.rsplit(".", 1)[-1] if "." in filename else "").lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file type '.{ext}'. Supported formats: {', '.join(sorted(SUPPORTED_EXTENSIONS))}"
        )

    if ext == "pdf":
        raw_text = _parse_pdf(file_bytes)
    elif ext == "docx":
        raw_text = _parse_docx(file_bytes)
    elif ext == "json":
        raw_text, json_metadata = _parse_json(file_bytes)
        metadata = extract_interview_metadata(raw_text)
        metadata = _merge_metadata(metadata, json_metadata)
        return _build_result(filename, raw_text, metadata)
    else:
        raw_text = file_bytes.decode("utf-8", errors="ignore")

    metadata = extract_interview_metadata(raw_text)
    return _build_result(filename, raw_text, metadata)


def _build_result(filename: str, raw_text: str, metadata: Dict[str, Optional[str]]) -> Dict[str, Any]:
    cleaned_text = raw_text.strip()
    if not cleaned_text:
        raise ValueError("Could not extract any text from the provided file.")

    return {
        "text": cleaned_text,
        "filename": filename,
        "metadata": metadata,
    }


def _parse_pdf(file_bytes: bytes) -> str:
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(file_bytes))
    pages = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            pages.append(page_text)
    return "\n".join(pages)


def _parse_docx(file_bytes: bytes) -> str:
    with zipfile.ZipFile(io.BytesIO(file_bytes)) as docx:
        xml_content = docx.read("word/document.xml")
    root = ET.fromstring(xml_content)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    paragraphs = []
    for el in root.iter():
        if el.tag.endswith("p"):
            texts = [t.text for t in el.findall(".//w:t", ns) if t.text]
            if texts:
                paragraphs.append("".join(texts))
    return "\n".join(paragraphs)


def _parse_json(file_bytes: bytes) -> tuple[str, Dict[str, Optional[str]]]:
    data = json.loads(file_bytes.decode("utf-8", errors="ignore"))

    metadata: Dict[str, Optional[str]] = {}
    transcript_parts: list[str] = []

    if isinstance(data, dict):
        metadata = {
            "title": _coerce_str(data.get("title") or data.get("interview_title")),
            "interviewee": _coerce_str(
                data.get("interviewee")
                or data.get("participant")
                or data.get("participant_name")
            ),
            "company": _coerce_str(data.get("company") or data.get("organization")),
            "date": _coerce_str(data.get("date") or data.get("interview_date")),
            "duration": _coerce_str(data.get("duration")),
            "interview_type": _coerce_str(data.get("interview_type") or data.get("type")),
            "interviewer_name": _coerce_str(
                data.get("interviewer_name") or data.get("interviewer")
            ),
        }

        if isinstance(data.get("raw_transcript"), str):
            transcript_parts.append(data["raw_transcript"])
        elif isinstance(data.get("transcript"), str):
            transcript_parts.append(data["transcript"])
        elif isinstance(data.get("transcript"), list):
            for entry in data["transcript"]:
                if isinstance(entry, dict):
                    speaker = entry.get("speaker") or entry.get("name") or "Speaker"
                    text = entry.get("text") or entry.get("content") or ""
                    if text:
                        transcript_parts.append(f"{speaker}: {text}")
                elif isinstance(entry, str):
                    transcript_parts.append(entry)
        elif isinstance(data.get("segments"), list):
            for entry in data["segments"]:
                if isinstance(entry, dict):
                    speaker = entry.get("speaker") or "Speaker"
                    text = entry.get("text") or ""
                    if text:
                        transcript_parts.append(f"{speaker}: {text}")

        if not transcript_parts:
            transcript_parts.append(json.dumps(data, indent=2))
    elif isinstance(data, list):
        for entry in data:
            if isinstance(entry, dict):
                speaker = entry.get("speaker") or entry.get("name") or "Speaker"
                text = entry.get("text") or entry.get("content") or ""
                if text:
                    transcript_parts.append(f"{speaker}: {text}")
            elif isinstance(entry, str):
                transcript_parts.append(entry)
    else:
        transcript_parts.append(str(data))

    return "\n".join(transcript_parts), metadata


def extract_interview_metadata(text: str) -> Dict[str, Optional[str]]:
    """
    Extract structured interview metadata from common transcript header formats.
    """
    metadata: Dict[str, Optional[str]] = {
        "title": None,
        "interviewee": None,
        "company": None,
        "date": None,
        "duration": None,
        "interview_type": None,
        "interviewer_name": None,
    }

    header_text, transcript_body = _split_header_and_transcript(text)
    search_text = header_text or text

    metadata["title"] = _match_labeled_field(
        search_text,
        ["interview title", "title", "session title", "meeting title"],
    )
    metadata["date"] = _match_labeled_field(
        search_text,
        ["interview date", "date", "session date", "recorded on"],
    )
    metadata["duration"] = _match_labeled_field(
        search_text,
        ["duration", "length", "session length"],
    )
    metadata["interview_type"] = _match_labeled_field(
        search_text,
        ["interview type", "session type", "call type", "meeting type"],
    )
    metadata["interviewer_name"] = _match_labeled_field(
        search_text,
        ["interviewer", "moderator", "host", "facilitator"],
    )

    participant_block = _match_block(search_text, ["participant", "interviewee", "customer", "guest"])
    if participant_block:
        lines = [line.strip() for line in participant_block.splitlines() if line.strip()]
        if lines:
            metadata["interviewee"] = lines[0]
            for line in lines[1:]:
                lower = line.lower()
                if any(token in lower for token in ["inc", "corp", "llc", "ltd", "company", "saas", "employees"]):
                    metadata["company"] = line
                    break
            if not metadata["company"] and len(lines) > 1:
                metadata["company"] = lines[-1]

    if transcript_body:
        metadata["transcript_body"] = transcript_body

    return metadata


def normalize_transcript_text(text: str) -> str:
    """
    Return the conversational transcript body, stripping structured headers when present.
    """
    _, transcript_body = _split_header_and_transcript(text)
    return transcript_body.strip() if transcript_body else text.strip()


def _split_header_and_transcript(text: str) -> tuple[str, str]:
    begin_match = re.search(
        r"(?:^|\n)\s*(?:begin\s+transcript|transcript\s+begin|start\s+transcript)\s*(?:\n|$)",
        text,
        flags=re.IGNORECASE,
    )
    end_match = re.search(
        r"(?:^|\n)\s*(?:end\s+transcript|transcript\s+end)\s*(?:\n|$)",
        text,
        flags=re.IGNORECASE,
    )

    if begin_match:
        start = begin_match.end()
        end = end_match.start() if end_match and end_match.start() > start else len(text)
        return text[:begin_match.start()].strip(), text[start:end].strip()

    return text.strip(), text.strip()


def _match_labeled_field(text: str, labels: list[str]) -> Optional[str]:
    label_pattern = "|".join(re.escape(label) for label in labels)
    pattern = rf"(?:^|\n)\s*(?:{label_pattern})\s*:?\s*\n?\s*(.+?)(?=\n\s*[A-Za-z][A-Za-z /]+:|\n\s*[-=]{{3,}}|\Z)"
    match = re.search(pattern, text, flags=re.IGNORECASE | re.DOTALL)
    if not match:
        return None
    value = match.group(1).strip()
    value = value.split("\n")[0].strip()
    return value or None


def _match_block(text: str, labels: list[str]) -> Optional[str]:
    label_pattern = "|".join(re.escape(label) for label in labels)
    pattern = rf"(?:^|\n)\s*(?:{label_pattern})\s*:?\s*\n([\s\S]+?)(?=\n\s*[A-Za-z][A-Za-z /]+:|\n\s*[-=]{{3,}}|\Z)"
    match = re.search(pattern, text, flags=re.IGNORECASE)
    if not match:
        return None
    return match.group(1).strip()


def _merge_metadata(
    primary: Dict[str, Optional[str]],
    secondary: Dict[str, Optional[str]],
) -> Dict[str, Optional[str]]:
    merged = dict(primary)
    for key, value in secondary.items():
        if value and not merged.get(key):
            merged[key] = value
    return merged


def _coerce_str(value: Any) -> Optional[str]:
    if value is None:
        return None
    text = str(value).strip()
    return text or None
