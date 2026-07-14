import pytest
from fastapi.testclient import TestClient

def test_get_concepts_empty(client: TestClient):
    # Register first
    user_payload = {
        "email": "concepts-tester@debrief.ai",
        "password": "test-password"
    }
    client.post("/api/auth/signup", json=user_payload)
    
    # Get concepts list
    response = client.get("/api/concepts")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) == 0
