import os
from typing import List, Dict, Literal
from pydantic import BaseModel
from agno.agent import Agent
from agno.models.ollama import Ollama
from dotenv import load_dotenv
from datetime import datetime
from stats_agent import PlayerStats
from highlights_agent import HighlightInsights
from tactics_agent import TacticalProfile

load_dotenv()

class ScoutReport(BaseModel):
    player_name: str
    executive_summary: str              # 2-3 sentences
    strengths: List[str]                # 4-6 items
    concerns: List[str]                 # 2-3 items
    tactical_fit: str                   # one paragraph
    value_assessment: str               # one sentence on market value vs performance
    recommendation: Literal[
        "sign_immediately",
        "monitor_closely",
        "loan_candidate",
        "not_recommended"
    ]
    radar_data: Dict[str, int]          # keys: pace, technique, pressing, creativity, defending, leadership (0-100)
    generated_at: str                   # ISO timestamp

def generate_report(stats: PlayerStats, highlights: HighlightInsights, tactics: TacticalProfile) -> ScoutReport:
    agent = Agent(
        model=Ollama(id="llama3.2:3b"),
        description="You are a senior football scout.",
        instructions=[
            "Generate a professional scouting report based on the provided data.",
            "Base radar scores on the statistical data and qualitative insights provided — do not invent arbitrary scores.",
            "The recommendation must be exactly one of: 'sign_immediately', 'monitor_closely', 'loan_candidate', 'not_recommended'.",
            "Be critical and objective. Focus on how the player fits into a professional team.",
            "Strictly follow the output schema."
        ],
        output_schema=ScoutReport
    )

    prompt = f"""
    PLAYER DATA:
    Name: {stats.name}
    Position: {stats.position}
    League: {stats.league}
    Stats: xG={stats.xg}, xA={stats.xa}, ProgPasses={stats.progressive_passes}, Pressures={stats.pressures}, Goals={stats.season_goals}, Assists={stats.season_assists}
    Market Value: {stats.market_value_eur} EUR
    Career Summary: {stats.career_summary}

    HIGHLIGHT ANALYSIS:
    Style: {highlights.playing_style}
    Strengths: {', '.join(highlights.strengths)}
    Weaknesses: {', '.join(highlights.weaknesses)}
    Tone: {highlights.commentary_tone}

    TACTICAL PROFILE:
    Type: {tactics.player_type}
    Best Formation: {tactics.best_formation}
    Manager Style: {tactics.best_manager_style}
    Comparable Players: {', '.join(tactics.comparable_players)}
    Notes: {tactics.tactical_notes}
    """

    try:
        result = agent.run(prompt)
        data = result.content

        # Ensure generated_at is set to now if the LLM doesn't provide it or provides a weird one
        if isinstance(data, str):
            report = ScoutReport.model_validate_json(data)
        elif isinstance(data, dict):
            report = ScoutReport.model_validate(data)
        else:
            report = data

        report.generated_at = datetime.now().isoformat()
        return report
    except Exception as e:
        print(f"LLM report generation error: {e}")
        return ScoutReport(
            player_name=stats.name,
            executive_summary="Error generating report summary.",
            strengths=[],
            concerns=["System error during generation"],
            tactical_fit="Analysis unavailable.",
            value_assessment="Unknown",
            recommendation="monitor_closely",
            radar_data={"pace": 50, "technique": 50, "pressing": 50, "creativity": 50, "defending": 50, "leadership": 50},
            generated_at=datetime.now().isoformat()
        )

if __name__ == "__main__":
    # Mock data for testing
    from stats_agent import PlayerStats
    from highlights_agent import HighlightInsights
    from tactics_agent import TacticalProfile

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
    test_tactics = TacticalProfile(
        player_type="Advanced Forward",
        best_formation="4-3-3",
        best_manager_style="Direct, high-service",
        comparable_players=["Robert Lewandowski"],
        tactical_notes="Elite finisher who thrives in space.",
        qdrant_context_used=True
    )

    print("Generating full scouting report test...")
    result = generate_report(test_stats, test_highlights, test_tactics)
    print(result.model_dump_json(indent=2))
