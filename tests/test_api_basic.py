import pytest
from fastapi.testclient import TestClient

from api.main import app


@pytest.fixture
def client(offline_query_io):
    """Create test client."""
    # TestClient expects app as first positional argument
    return TestClient(app)


@pytest.mark.unit
def test_health_check(client):
    """Test health check endpoint."""
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "rag-pipeline"}


@pytest.mark.unit
def test_metrics_endpoint(client):
    """Test metrics endpoint returns Prometheus format."""
    response = client.get("/metrics")
    assert response.status_code == 200

    # Check content type
    content_type = response.headers.get("content-type", "")
    assert "text/plain" in content_type

    # Check for Prometheus format markers
    content = response.text
    assert "# HELP" in content or "# TYPE" in content or "rag_requests_total" in content


@pytest.mark.unit
def test_query_endpoint_schema(client):
    """Test query endpoint returns expected schema."""
    payload = {
        "question": "What is machine learning?",
        "k": 4,
        "top_k_bm25": 8,
        "top_k_vec": 8,
        "rrf_k": 60,
        "provider": "openai",
    }

    response = client.post("/api/v1/query", json=payload)

    assert response.status_code == 200
    data = response.json()
    assert data["answer"] == "Answer from the test provider."
    assert data["sources"][0]["document"]["content"] == "A published source."
    assert data["sources"][0]["score"] == 0.8
    assert data["processing_time_ms"] >= 0


@pytest.mark.unit
def test_query_endpoint_default_params(client):
    """Test query endpoint with minimal params."""
    payload = {"question": "Test question"}

    response = client.post("/api/v1/query", json=payload)

    # Should accept with defaults
    assert response.status_code == 200


@pytest.mark.unit
def test_query_endpoint_invalid_request(client):
    """Test query endpoint with invalid request."""
    payload = {}  # Missing required question field

    response = client.post("/api/v1/query", json=payload)

    # Should return 422 for validation error
    assert response.status_code == 422


def test_failed_retrieval_is_not_a_successful_answer(client, monkeypatch):
    from unittest.mock import AsyncMock
    from uuid import uuid4

    from src.api.routers import query
    from src.core.models import ExperimentVariant, QueryResult, QueryStatus

    failed = QueryResult(
        query_id=uuid4(),
        query_text="test",
        answer="",
        experiment_variant=ExperimentVariant.BASELINE,
        confidence_score=0.0,
        processing_time_ms=1.0,
        token_count=0,
        cost_usd=0.0,
        status=QueryStatus.FAILED,
    )
    monkeypatch.setattr(
        query, "process_query_with_hybrid_retriever", AsyncMock(side_effect=RuntimeError)
    )
    monkeypatch.setattr(query.rag_pipeline, "process_query", AsyncMock(return_value=failed))
    assert client.post("/api/v1/query", json={"query": "test"}).status_code == 503
