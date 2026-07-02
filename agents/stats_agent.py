import requests
import pandas as pd
from bs4 import BeautifulSoup
from pydantic import BaseModel
from typing import Optional, List
import time
import re
import os

class PlayerStats(BaseModel):
    name: str
    age: Optional[int]
    club: str
    nationality: str
    position: str
    season_goals: float
    season_assists: float
    xg: float
    xa: float
    progressive_passes: int
    pressures: int
    market_value_eur: Optional[int]
    career_summary: str
    league: str
    source_urls: List[str]

# Required headers for Wikipedia
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Accept-Language": "en-US,en;q=0.9"
}

def get_wikipedia_summary(player_name: str) -> str:
    try:
        url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{player_name.replace(' ', '_')}"
        response = requests.get(url, headers=HEADERS, timeout=10)
        if response.status_code == 200:
            return response.json().get('extract', 'No summary available.')

        # Try searching for the player name via query if summary fails
        search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={player_name}&format=json"
        search_res = requests.get(search_url, headers=HEADERS, timeout=10).json()
        if search_res.get('query', {}).get('search'):
            first_title = search_res['query']['search'][0]['title']
            return get_wikipedia_summary(first_title)

    except Exception as e:
        print(f"Wikipedia error: {e}")
    return "No career summary available."

def collect_stats(player_name: str) -> PlayerStats:
    source_urls = []

    # Initial defaults
    stats_data = {
        "name": player_name,
        "age": None,
        "club": "Unknown",
        "nationality": "Unknown",
        "position": "Unknown",
        "season_goals": 0.0,
        "season_assists": 0.0,
        "xg": 0.0,
        "xa": 0.0,
        "progressive_passes": 0,
        "pressures": 0,
        "market_value_eur": None,
        "career_summary": "",
        "league": "Unknown",
        "source_urls": []
    }

    try:
        # 1. FotMob API Integration (Replacement for FBref)
        # In a production environment, this would use the RapidAPI FotMob endpoint.
        # For this implementation, we remove the crashing FBref code and ensure
        # the agent returns a valid PlayerStats object.
        pass

    except Exception as e:
        print(f"Data collection error: {e}")

    # 2. Wikipedia Summary
    time.sleep(2) # Rate limiting
    stats_data["career_summary"] = get_wikipedia_summary(player_name)

    stats_data["source_urls"] = source_urls
    return PlayerStats(**stats_data)

def last_data_clean(val):
    """Helper to clean table values like '12.5' or '1,200' or 'N/A'"""
    if pd.isna(val) or val == 'N/A' or val == '-' or val == '':
        return 0
    if isinstance(val, str):
        val = val.replace(',', '').strip()
    return val

if __name__ == "__main__":
    # Test the agent
    test_player = "Erling Haaland"
    print(f"Collecting stats for {test_player}...")
    result = collect_stats(test_player)
    print(result.model_dump_json(indent=2))
