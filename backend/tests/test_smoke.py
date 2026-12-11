from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_app_starts():
    assert app is not None


def test_docs_reachable():
    response = client.get("/api/docs")
    assert response.status_code == 200
