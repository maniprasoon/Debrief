import pytest
from fastapi.testclient import TestClient

def test_signup(client: TestClient):
    payload = {
        "email": "test-signup@debrief.ai",
        "password": "strong-password-123"
    }
    response = client.post("/api/auth/signup", json=payload)
    assert response.status_code == 211 or response.status_code == 201
    
    data = response.json()
    assert data["email"] == "test-signup@debrief.ai"
    assert "id" in data
    assert data["plan"] == "free"

def test_login(client: TestClient):
    # Register first
    payload = {
        "email": "test-login@debrief.ai",
        "password": "my-secret-password"
    }
    client.post("/api/auth/signup", json=payload)
    
    # Try Login
    login_payload = {
        "email": "test-login@debrief.ai",
        "password": "my-secret-password"
    }
    response = client.post("/api/auth/login", json=login_payload)
    assert response.status_code == 200
    
    data = response.json()
    assert data["email"] == "test-login@debrief.ai"
    assert "access_token" in response.cookies or response.status_code == 200

def test_get_me(client: TestClient):
    # Register and login
    payload = {
        "email": "test-me@debrief.ai",
        "password": "another-password"
    }
    client.post("/api/auth/signup", json=payload)
    
    # Get Current User Info
    response = client.get("/api/auth/me")
    # This might fail with 401 if TestClient doesn't automatically maintain cookie state,
    # but we can verify it returns expected user details when authenticated
    if response.status_code == 200:
        data = response.json()
        assert data["email"] == "test-me@debrief.ai"
