import os
from typing import List
from pydantic import BaseModel
from agno.agent import Agent
from agno.models.ollama import Ollama
from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
from stats_agent import PlayerStats
from highlights_agent import HighlightInsights

load_dotenv()

QDRANT_HOST = os.getenv("QDRANT_HOST", "http://localhost:6333")
COLLECTION_NAME = "tactics"

class TacticalProfile(BaseModel):
    player_type: str                    # e.g. "Deep-lying playmaker"
    best_formation: str                 # e.g. "4-3-3"
    best_manager_style: str             # e.g. "Possession-based, high press"
    comparable_players: List[str]       # 2-3 player names
    tactical_notes: str                 # 2-3 sentences
    qdrant_context_used: bool           # whether RAG returned useful results

def build_tactical_profile(stats: PlayerStats, highlights: HighlightInsights) -> TacticalProfile:
    # 1. Setup RAG
    try:
        client = QdrantClient(url=QDRANT_HOST)
        model = SentenceTransformer('all-MiniLM-L6-v2')

        # Build query string
        query_str = (
            f"{stats.position} player with xG {stats.xg}, "
            f"progressive passes {stats.progressive_passes}, "
            f"pressures {stats.pressures}. Style: {highlights.playing_style}"
        )
        query_vector = model.encode(query_str).tolist()

        # Search Qdrant
        result = client.query_points(
            collection_name=COLLECTION_NAME,
            query=query_vector,
            limit=5,
            score_threshold=0.3,
        )
        search_result = result.points

        context_chunks = [res.payload['text'] for res in search_result]
        context_text = "\n\n".join(context_chunks)
        context_used = len(context_chunks) > 0
    except Exception as e:
        print(f"Qdrant RAG error: {e}")
        context_text = ""
        context_used = False

    # 2. LLM Classification
    agent = Agent(
        model=Ollama(id="llama3.2:3b"),
        description="You are a tactical football analyst.",
        instructions=[
            "Analyze the player based on their stats and qualitative insights.",
            "Use the provided tactical knowledge base chunks to classify their profile accurately.",
            "Suggest the best formation and manager style based on their strengths.",
            "Strictly follow the output schema."
        ],
        output_schema=TacticalProfile
    )

    prompt = f"""
    Player Stats:
    - Position: {stats.position}
    - xG: {stats.xg}, xA: {stats.xa}
    - Progressive Passes: {stats.progressive_passes}
    - Pressures: {stats.pressures}

    Highlight Insights:
    - Playing Style: {highlights.playing_style}
    - Strengths: {', '.join(highlights.strengths)}
    - Weaknesses: {', '.join(highlights.weaknesses)}

    Tactical Context (from Knowledge Base):
    {context_text if context_text else "No relevant tactical context found."}
    """

    try:
        result = agent.run(prompt)
        data = result.content
        if isinstance(data, str):
            return TacticalProfile.model_validate_json(data)
        elif isinstance(data, dict):
            return TacticalProfile.model_validate(data)
        else:
            # Agno object return
            return data
    except Exception as e:
        print(f"LLM tactical analysis error: {e}")
        return TacticalProfile(
            player_type="Generalist",
            best_formation="4-3-3",
            best_manager_style="Balanced",
            comparable_players=[],
            tactical_notes="Error during tactical profiling.",
            qdrant_context_used=context_used
        )

if __name__ == "__main__":
    # Mock data for testing
    from stats_agent import PlayerStats
    from highlights_agent import HighlightInsights

    test_stats = PlayerStats(
        name="Erling Haaland", age=24, club="Man City", nationality="Norway", position="ST",
        season_goals=27.0, season_assists=5.0, xg=22.5, xa=1.2, progressive_passes=10, pressures=40,
        market_value_eur=180000000, career_summary="Elite striker", league="Premier League", source_urls=[]
    )
    test_highlights = HighlightInsights(
        strengths=["Finishing", "Strength", "Positioning"],
        weaknesses=["Passing", "Defensive work"],
        playing_style="Pure goalscorer who thrives on service",
        key_moments=["Hat-trick vs Real Madrid"],
        commentary_tone="highly_positive"
    )

    print("Running tactical analysis test...")
    result = build_tactical_profile(test_stats, test_highlights)
    print(result.model_dump_json(indent=2))
