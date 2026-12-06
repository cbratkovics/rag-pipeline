# Run the workbench locally

The [public workbench](https://rag-pipeline-eta.vercel.app/) can serve the walkthrough without a hosted API. The FastAPI service, seed corpus and query interface can run locally.

1. Install Python 3.12, uv and Node.js 20 or later. Start Redis on your local machine. From the repository root, run `uv sync --frozen`.
2. Copy `.env.example` to `.env`. Configure the backend with your own `OPENAI_API_KEY`, `REDIS_URL`, `VECTOR_STORE_TYPE=chromadb` and `CHROMA_PERSIST_DIR=.chroma`. Keep provider keys on the backend.
3. Start the API with `uv run uvicorn src.api.main:app --port 8000`. Check `curl -fsS http://localhost:8000/healthz` for `{"status":"ok"}`.
4. To index the included example documents in your local store, run `uv run python -m src.rag.ingest --data-dir data/seed` from the same directory with the same embedding model and Chroma settings.
5. In a second terminal, run `cd frontend && npm ci && npm run dev`. Open [the local frontend](http://localhost:3000) and ask a question about the indexed documents. A successful query should return an answer and at least one matching source. Generation uses your configured provider.

## Optional hosted API

On Vercel, leave the public API URL unset for the walkthrough. If a new backend is deployed, set `NEXT_PUBLIC_API_URL` to its HTTPS base URL, allow the frontend origin in FastAPI, and rebuild the frontend. Verify both `/healthz` and a known-document query before reporting hosted inference as available. The frontend’s own `/health` reports website health only.
