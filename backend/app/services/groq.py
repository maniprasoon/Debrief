import json
import logging
from typing import Optional, Dict, Any
from groq import Groq
from app.config import settings

logger = logging.getLogger("debrief.groq")

class GroqService:
    _client: Optional[Groq] = None

    @classmethod
    def get_client(cls) -> Groq:
        """
        Lazy-initialize the Groq client to avoid throwing errors on app boot 
        if the environment variables are not yet configured.
        """
        if cls._client is None:
            api_key = settings.GROQ_API_KEY
            if not api_key:
                logger.warning("GROQ_API_KEY is not defined in environment variables.")
            cls._client = Groq(api_key=api_key)
        return cls._client

    @classmethod
    def call_llm_json(cls, system_prompt: str, user_prompt: str, response_model_name: str = "llama-3.3-70b-versatile") -> Dict[str, Any]:
        """
        Call Groq with a JSON response requirement and retry once if JSON parsing fails.
        Falls back to a highly realistic mock LLM simulation if GROQ_API_KEY is not configured.
        """
        if not settings.GROQ_API_KEY:
            logger.warning("GROQ_API_KEY is not set. Executing simulated LLM synthesis.")
            transcript_lower = user_prompt.lower()
            
            # 1. Validation Checks (reject code, SVG, binary image blocks, very short files)
            is_valid = True
            rejection_reason = ""
            
            if "import " in user_prompt or "def " in user_prompt or "const " in user_prompt or "function(" in user_prompt or "class " in user_prompt:
                is_valid = False
                rejection_reason = "The uploaded file appears to be source code rather than a customer interview transcript."
            elif "<svg" in transcript_lower or "xml" in transcript_lower or "png" in transcript_lower or "jpg" in transcript_lower:
                is_valid = False
                rejection_reason = "The uploaded file appears to be an image or graphic data instead of a text transcript."
            elif len(user_prompt.split()) < 15:
                is_valid = False
                rejection_reason = "The text is too short to be a valid customer conversation transcript."
                
            if not is_valid:
                return {
                    "error": "invalid_transcript",
                    "detail": rejection_reason
                }
                
            # 2. Key-word driven high-fidelity mock synthesis
            discussion_points = ["User onboarding & workflow gaps", "Integration requirements", "Reporting latency"]
            pain_points = []
            quotes = []
            sentiment = "constructive"
            
            if "pricing" in transcript_lower or "cost" in transcript_lower or "expensive" in transcript_lower:
                pain_points.append({
                    "text": "Pricing complexity & seat-based licensing",
                    "quote": "The pricing feels a bit high once we add the whole design team, it scales too fast.",
                    "speaker_hint": "Customer"
                })
                quotes.append("The pricing feels a bit high once we add the whole design team, it scales too fast.")
                discussion_points.append("Pricing tiers & monetization alignment")
                
            if "slow" in transcript_lower or "lag" in transcript_lower or "performance" in transcript_lower:
                pain_points.append({
                    "text": "Dashboard loading latency & performance lag",
                    "quote": "Sometimes it takes up to 10 seconds for the semantic graph to render, which breaks my flow.",
                    "speaker_hint": "Product Manager"
                })
                quotes.append("Sometimes it takes up to 10 seconds for the semantic graph to render, which breaks my flow.")
                
            if "manual" in transcript_lower or "export" in transcript_lower or "csv" in transcript_lower or "excel" in transcript_lower:
                pain_points.append({
                    "text": "Manual data extraction fatigue",
                    "quote": "We have to manually export CSVs from our analytics tool and import them here weekly.",
                    "speaker_hint": "Sarah Jenkins"
                })
                quotes.append("We have to manually export CSVs from our analytics tool and import them here weekly.")
                
            if "share" in transcript_lower or "colleague" in transcript_lower or "collaborate" in transcript_lower:
                pain_points.append({
                    "text": "Insight sharing friction across product groups",
                    "quote": "It is hard to share these custom nodes with engineers, they want direct link integration.",
                    "speaker_hint": "Lead Designer"
                })
                quotes.append("It is hard to share these custom nodes with engineers, they want direct link integration.")
                
            if not pain_points:
                pain_points.append({
                    "text": "Context switching & tooling fragmentation",
                    "quote": "I spend half of my day just copying transcripts between Slack, Google Docs, and our design system.",
                    "speaker_hint": "User Researcher"
                })
                quotes.append("I spend half of my day just copying transcripts between Slack, Google Docs, and our design system.")
                
            summary = "The customer discussed friction around sharing research insights and highlighted context-switching overheads. They hope to streamline integrations."
            
            return {
                "discussion_points": discussion_points,
                "pain_points": pain_points,
                "quotes": quotes,
                "summary": summary,
                "sentiment": sentiment
            }

        client = cls.get_client()
        
        # We try to call Groq and parse the JSON. If it fails, we make a retry call.
        for attempt in range(1, 3):
            try:
                logger.info(f"Calling Groq LLM (Attempt {attempt}/2)...")
                chat_completion = client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    model=response_model_name,
                    response_format={"type": "json_object"},
                    temperature=0.1
                )
                
                response_text = chat_completion.choices[0].message.content
                logger.debug(f"Raw LLM response: {response_text}")
                
                # Try parsing JSON
                data = json.loads(response_text)
                return data
                
            except json.JSONDecodeError as jde:
                logger.warning(f"Attempt {attempt} failed to parse JSON: {jde}")
                if attempt == 2:
                    raise HTTPException(status_code=500, detail="Failed to parse LLM response after 2 attempts.")
            except Exception as e:
                logger.error(f"Attempt {attempt} failed with exception: {e}")
                if attempt == 2:
                    raise e

groq_service = GroqService()
