# CLAUDE.md - Football Scout AI

## Project Overview
An AI-powered professional football scouting system that generates detailed, data-driven scouting reports. It combines quantitative statistical analysis, qualitative highlight reel evaluation, and tactical RAG (Retrieval-Augmented Generation) to provide professional-grade player assessments.

## Architecture
The system uses a sequential multi-agent pipeline to synthesize a report:
1. **Stats Agent**: Collects quantitative performance data and career summaries.
2. **Highlights Agent**: Analyzes YouTube commentary transcripts for qualitative insights (strengths/weaknesses).
3. **Tactics Agent**: Performs RAG against a Qdrant vector database to classify player type and tactical fit.
4. **Report Agent**: Synthesizes all inputs into a final professional scouting report with radar scores and a signing recommendation.

**Chain**: `Stats` $\rightarrow$ `Highlights` $\rightarrow$ `Tactics` $\rightarrow$ `Report`

## Tech Stack
- **AI Framework**: `agno`
- **LLM**: `ollama` (llama3.2:3b)
- **Vector DB**: `qdrant`
- **Embeddings**: `sentence-transformers`
- **Backend**: `fastapi`, `sse-starlette` (for progress streaming)
- **Frontend**: `next.js`, `recharts` (radar charts), `lucide-react` (icons), `copilotkit`
- **Database**: `sqlite3` (caching and watchlist)

## Critical Rules
- **React UI**: Never use `<form>` tags; use `div` + `onClick` + `onKeyDown`.
- **Logic**: Never delegate deterministic logic to the LLM; Python must handle all validation, comparisons, and range checks.
- **Agno Agents**: Always use `output_schema` on every agent that calls the LLM.
- **Defensive Parsing**: Always add defensive parsing after every `agent.run()` call (handle `str`, `dict`, and already-parsed model objects).
- **SQLite Queries**: Always use `id DESC`, not `recorded_at DESC`.
- **Caching**: Always check SQLite cache before hitting any external API.
- **Error Handling**: Never raise exceptions in agent functions; always return safe defaults.
- **Scraping**: FBref is Cloudflare-blocked; do not attempt to scrape it.
- **Qdrant**: Use `uuid4()` for all point IDs; never use `hash()`.

## Data Sources
- **Player Stats**: FotMob unofficial API
- **Career Summary**: Wikipedia API
- **Highlight Transcripts**: YouTube Data API & `youtube-transcript-api`

## Environment Variables
```env
YOUTUBE_API_KEY=...
RAPIDAPI_KEY=...
FOOTBALL_DATA_TOKEN=...
QDRANT_HOST=...
OLLAMA_HOST=...
```

## How to Run
- **Backend**: `python agents/main.py`
- **Frontend**: `cd frontend && npm install && npm run dev`
- **Knowledge Base Ingestion**: `python scripts/ingest_tactics.py`

## Known Issues & Applied Fixes
- **Qdrant ID Error**: Fixed point IDs using `hash()` (which produced signed integers) by switching to `uuid4()`.
- **Qdrant API Change**: `recreate_collection` is deprecated; replaced with `collection_exists` check $\rightarrow$ `create_collection`.
- **Agno Dependency**: Added `openai` package to `requirements.txt` (required by agno even when using Ollama).
- **YouTube API Change**: `YouTubeTranscriptApi.get_transcript()` is no longer a class method; replaced with `api = YouTubeTranscriptApi(); api.fetch(video_id)`.
- **Import Errors**: Replaced relative imports (`from .module import`) with absolute imports to allow running files directly.
- **Next.js Config**: `next.config.ts` was unsupported by the current version; renamed to `next.config.mjs` using ESModule syntax.
- **FBref Block**: Removed all FBref scraping due to 403 Cloudflare blocks; replaced with FotMob API.

## File Structure
- `agents/`: Core AI agent logic and orchestration.
- `data/`: `scout.db` (SQLite) and `tactics_kb/` (Tactical markdown files).
- `frontend/`: Next.js application (app router).
- `deploy/`: Docker and docker-compose configurations.
- `scripts/`: Utility scripts (e.g., `ingest_tactics.py`).

## Maintenance Rule
`CLAUDE.md` must be updated at the end of every session and whenever a bug is fixed, a new feature is added, a data source changes, or a critical rule is discovered. It is the single source of truth for resuming work.
