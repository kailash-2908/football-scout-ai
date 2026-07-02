import asyncio
from typing import Optional, Callable
from db import get_cached_report, save_report, cache_expired
from stats_agent import collect_stats, PlayerStats
from highlights_agent import analyse_highlights, HighlightInsights
from tactics_agent import build_tactical_profile, TacticalProfile
from report_agent import generate_report, ScoutReport

async def scout_player(
    player_name: str,
    progress_callback: Optional[Callable] = None
) -> ScoutReport:
    # 1. Check cache
    cached = get_cached_report(player_name)
    if cached and not cache_expired(player_name):
        return ScoutReport.model_validate_json(cached)

    # 2. Run agents sequentially
    # We wrap sync agents in to_thread to avoid blocking the event loop

    if progress_callback:
        await progress_callback("Collecting stats from FBref...")
    stats = await asyncio.to_thread(collect_stats, player_name)

    if progress_callback:
        await progress_callback("Analysing highlight transcripts...")
    highlights = await asyncio.to_thread(analyse_highlights, player_name, stats.position)

    if progress_callback:
        await progress_callback("Running tactical analysis...")
    tactics = await asyncio.to_thread(build_tactical_profile, stats, highlights)

    if progress_callback:
        await progress_callback("Generating scouting report...")
    report = await asyncio.to_thread(generate_report, stats, highlights, tactics)

    # 3. Cache result
    save_report(player_name, report.model_dump_json())

    return report
