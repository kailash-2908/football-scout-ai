import os
from typing import List, Literal, Optional
from pydantic import BaseModel
from agno.agent import Agent
from agno.models.ollama import Ollama
from youtube_transcript_api import YouTubeTranscriptApi
from googleapiclient.discovery import build
from dotenv import load_dotenv

load_dotenv()

class HighlightInsights(BaseModel):
    strengths: List[str]       # exactly 3-5 items
    weaknesses: List[str]      # exactly 2-3 items
    playing_style: str         # one sentence
    key_moments: List[str]     # notable plays mentioned in commentary
    commentary_tone: Literal["highly_positive", "positive", "mixed", "critical"]

def get_youtube_video_ids(player_name: str, position: str) -> List[str]:
    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key:
        print("YOUTUBE_API_KEY not found in environment.")
        return []

    try:
        youtube = build("youtube", "v3", developerKey=api_key)
        search_query = f"{player_name} highlights 2024 {position}"
        request = youtube.search().list(
            q=search_query,
            part="id",
            maxResults=3,
            type="video"
        )
        response = request.execute()
        return [item['id']['videoId'] for item in response.get('items', [])]
    except Exception as e:
        print(f"YouTube API error: {e}")
        return []

def get_transcripts(video_ids: List[str]) -> str:
    all_text = []
    api = YouTubeTranscriptApi()
    for vid in video_ids:
        try:
            transcript_list = api.fetch(vid)
            text = " ".join([t.text for t in transcript_list])
            all_text.append(text)
        except Exception as e:
            print(f"Could not get transcript for {vid}: {e}")

    return " ".join(all_text)[:3000]

def analyse_highlights(player_name: str, position: str) -> HighlightInsights:
    # 1. Get Video IDs
    video_ids = get_youtube_video_ids(player_name, position)

    # 2. Get Transcripts
    transcripts = get_transcripts(video_ids)

    if not transcripts:
        return HighlightInsights(
            strengths=[],
            weaknesses=[],
            playing_style="Unable to analyze highlights due to missing transcripts.",
            key_moments=[],
            commentary_tone="mixed"
        )

    # 3. LLM Analysis
    agent = Agent(
        model=Ollama(id="llama3.2:3b"),
        description="You are a professional football scout analyst.",
        instructions=[
            "Extract qualitative observations about this player from the provided commentary transcripts.",
            "Focus on technical ability, movement, decision-making, and physical attributes.",
            "Be specific and concise.",
            "Strictly follow the output schema."
        ],
        output_schema=HighlightInsights
    )

    prompt = f"Player: {player_name}\nPosition: {position}\n\nTranscripts:\n{transcripts}"

    try:
        result = agent.run(prompt)
        # Defensive parsing as per critical rules
        data = result.content
        if isinstance(data, str):
            return HighlightInsights.model_validate_json(data)
        elif isinstance(data, dict):
            return HighlightInsights.model_validate(data)
        else:
            # Agno sometimes returns the object directly if output_schema is used
            return data
    except Exception as e:
        print(f"LLM analysis error: {e}")
        return HighlightInsights(
            strengths=[],
            weaknesses=[],
            playing_style="Error during LLM analysis.",
            key_moments=[],
            commentary_tone="mixed"
        )

if __name__ == "__main__":
    # Test the agent
    test_player = "Lamine Yamal"
    test_pos = "Right Wing"
    print(f"Analysing highlights for {test_player} ({test_pos})...")
    result = analyse_highlights(test_player, test_pos)
    print(result.model_dump_json(indent=2))
