# ⚽ Football Scout AI

An AI-powered professional football scouting system that generates detailed, data-driven scouting reports. By combining quantitative statistical analysis, qualitative highlight reel evaluation, and tactical Retrieval-Augmented Generation (RAG), the system provides professional-grade player assessments to aid recruitment and tactical planning.

## 🚀 Overview

Football Scout AI automates the tedious process of player discovery and analysis. Instead of manually scouring stats and watching hours of footage, the system uses a multi-agent pipeline to synthesize a comprehensive report including radar scores and signing recommendations.

## 🏗 Architecture

The system employs a sequential multi-agent pipeline to ensure depth and accuracy:

**Stats Agent** $\rightarrow$ **Highlights Agent** $\rightarrow$ **Tactics Agent** $\rightarrow$ **Report Agent**

1.  **Stats Agent**: Collects quantitative performance data and career summaries.
2.  **Highlights Agent**: Analyzes YouTube commentary transcripts to extract qualitative insights, strengths, and weaknesses.
3.  **Tactics Agent**: Performs RAG against a Qdrant vector database to classify player type and evaluate tactical fit.
4.  **Report Agent**: Synthesizes all previous inputs into a final professional scouting report, including radar charts and a final recommendation.

## 🛠 Tech Stack

### Backend
- **AI Framework**: `agno`
- **LLM**: `ollama` (llama3.2:3b)
- **Vector DB**: `qdrant`
- **Embeddings**: `sentence-transformers`
- **API**: `fastapi` with `sse-starlette` for real-time progress streaming
- **Database**: `sqlite3` (for caching and watchlists)

### Frontend
- **Framework**: `next.js` (App Router)
- **Visualization**: `recharts` (Radar charts)
- **UI Components**: `lucide-react`, `copilotkit`

## 📦 Installation & Setup

### Environment Variables
Create a `.env` file in the root directory with the following keys:

```env
YOUTUBE_API_KEY=your_youtube_api_key
RAPIDAPI_KEY=your_rapidapi_key
FOOTBALL_DATA_TOKEN=your_football_data_token
QDRANT_HOST=your_qdrant_host
OLLAMA_HOST=your_ollama_host
```

### Backend Setup
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. (Optional) Ingest tactical knowledge base:
   ```bash
   python scripts/ingest_tactics.py
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## 🏃 How to Run

### Start the Backend
```bash
python agents/main.py
```

### Start the Frontend
```bash
cd frontend
npm run dev
```

## 📂 Project Structure

- `agents/`: Core AI agent logic and orchestration pipeline.
- `data/`: Contains `scout.db` (SQLite) and `tactics_kb/` (Tactical markdown files).
- `frontend/`: Next.js application.
- `deploy/`: Docker and docker-compose configurations for easy deployment.
- `scripts/`: Utility scripts, including the knowledge base ingestion script.

## 📊 Data Sources
- **Player Stats**: FotMob unofficial API
- **Career Summary**: Wikipedia API
- **Highlight Transcripts**: YouTube Data API & `youtube-transcript-api`
