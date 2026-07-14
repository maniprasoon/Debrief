import pytest
from unittest.mock import patch, MagicMock
from app.pipeline.nodes.extract import extract_node
from app.pipeline.nodes.embed import embed_node

@patch("app.services.groq.groq_service.call_llm_json")
def test_extract_node(mock_call):
    # Set up mock response
    mock_call.return_value = {
        "discussion_points": ["spreadsheet bottlenecks"],
        "pain_points": [
            {
                "text": "manual spreadsheet exports are tedious",
                "quote": "it feels like we are literally paying an export tax",
                "speaker_hint": "Alex"
            }
        ],
        "quotes": ["zero narrative"],
        "summary": "This is a summary of the spreadsheet bottlenecks interview.",
        "sentiment": "constructive"
    }
    
    state = {"raw_transcript": "Alex: We are using spreadsheet exports."}
    result = extract_node(state)
    
    assert "discussion_points" in result
    assert "pain_points" in result
    assert len(result["pain_points"]) == 1
    assert result["pain_points"][0]["speaker_hint"] == "Alex"

@patch("app.services.embedding.embedding_service.get_embedding")
def test_embed_node(mock_embed):
    # Mock embedding vector of size 384
    mock_embed.return_value = [0.1] * 384
    
    state = {
        "pain_points": [
            {
                "text": "manual spreadsheet exports are tedious",
                "quote": "it feels like we are literally paying an export tax",
                "speaker_hint": "Alex"
            }
        ]
    }
    
    result = embed_node(state)
    assert "embeddings" in result
    assert len(result["embeddings"]) == 1
    assert len(result["embeddings"][0]) == 384
