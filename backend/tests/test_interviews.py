import pytest
from unittest.mock import patch
from fastapi.testclient import TestClient

def test_get_interviews_unauthorized(client: TestClient):
    response = client.get("/api/interviews")
    assert response.status_code == 401

@patch("app.api.interviews.run_pipeline")
def test_create_interview(mock_run, client: TestClient):
    # Set up pipeline mock
    mock_run.return_value = {
        "discussion_points": ["spreadsheet pain", "stakeholders"],
        "pain_points": [{"text": "confusing prices", "quote": "i hated the plans", "speaker_hint": "John"}],
        "quotes": ["this sucks"],
        "embeddings": [[0.1] * 384],
        "matched_concepts": [{"action": "create", "score": 0.0}]
    }
    
    # Sign up
    user_payload = {
        "email": "interview-tester@debrief.ai",
        "password": "test-password"
    }
    client.post("/api/auth/signup", json=user_payload)
    
    # Post Interview
    interview_payload = {
        "title": "Interview with Alex",
        "raw_transcript": "Alex: We are using spreadsheets. I hate it."
    }
    
    # We execute
    response = client.post("/api/interviews", json=interview_payload)
    assert response.status_code == 201
    
    data = response.json()
    assert data["title"] == "Interview with Alex"
    assert data["status"] == "completed"
