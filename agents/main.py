import os
import json
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Request, Query
from fastapi.middleware.cors import CORSMiddleware
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel

from orchestrator import scout_player
from db import get_cached_report, get_watchlist, add_to_watchlist, remove_from_watchlist
from report_agent import ScoutReport

app = FastAPI(title="Football Scout AI API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://172.31.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScoutRequest(BaseModel):
    player_name: str

@app.post("/api/scout")
async def scout_sync(request: ScoutRequest):
    try:
        report = await scout_player(request.player_name)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/scout/stream/{name}")
async def scout_stream(name: str):
    async def event_generator():
        import asyncio
        queue = asyncio.Queue()
        step = 1
        total = 4

        async def progress_callback(message: str):
            nonlocal step
            await queue.put({
                "type": "progress",
                "message": message,
                "step": step,
                "total": total,
                "done": False if step < total else True
            })
            step += 1

        try:
            # Run scout_player as a background task
            task = asyncio.create_task(scout_player(name, progress_callback=progress_callback))

            while not task.done():
                try:
                    # Wait for progress updates from the queue
                    msg = await asyncio.wait_for(queue.get(), timeout=1.0)
                    yield {"data": json.dumps(msg)}
                except asyncio.TimeoutError:
                    continue

            report = await task
            yield {"data": json.dumps({
                "type": "complete",
                "report": report.model_dump()
            })}
        except Exception as e:
            yield {"data": json.dumps({
                "type": "error",
                "message": f"Error scouting player: {str(e)}"
            })}

    return EventSourceResponse(event_generator())

@app.get("/api/report/{name}")
async def get_report(name: str):
    cached = get_cached_report(name)
    if not cached:
        raise HTTPException(status_code=404, detail="Report not found in cache")
    return ScoutReport.model_validate_json(cached)

@app.get("/api/compare")
async def compare_players(players: List[str] = Query(...)):
    reports = []
    for name in players:
        cached = get_cached_report(name)
        if cached:
            reports.append(ScoutReport.model_validate_json(cached))
        else:
            # Optional: trigger scouting if not cached, but for comparison we usually expect cached
            reports.append({"player_name": name, "error": "Not cached"})
    return reports

@app.post("/api/watchlist")
async def add_player_to_watchlist(request: ScoutRequest):
    cached = get_cached_report(request.player_name)
    if not cached:
        raise HTTPException(status_code=404, detail="Player must be scouted before adding to watchlist")

    report = ScoutReport.model_validate_json(cached)
    add_to_watchlist(report.player_name, report.recommendation, json.dumps(report.radar_data))
    return {"status": "success", "message": f"{report.player_name} added to watchlist"}

@app.get("/api/watchlist")
async def list_watchlist():
    return get_watchlist()

@app.delete("/api/watchlist/{name}")
async def delete_from_watchlist(name: str):
    remove_from_watchlist(name)
    return {"status": "success", "message": f"{name} removed from watchlist"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
