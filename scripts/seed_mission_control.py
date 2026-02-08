#!/usr/bin/env python3
"""
Seed Mission Control with initial tasks
"""

import requests
import json
from datetime import datetime

API_URL = "http://localhost:3000/api/tasks"

def create_task(title, description, status, assignee, priority, labels):
    """Create a task via API"""
    now = datetime.now().isoformat()
    task = {
        "title": title,
        "description": description,
        "status": status,
        "assignee": assignee,
        "priority": priority,
        "labels": labels,
        "created": now,
        "updated": now
    }
    
    try:
        res = requests.post(API_URL, json=task)
        if res.status_code == 201:
            print(f"[OK] Created: {title}")
            return res.json()
        else:
            print(f"[FAIL] Failed: {title}")
    except Exception as e:
        print(f"[ERROR] {title}: {e}")
    return None

def main():
    print("Seeding Mission Control...\n")
    
    # Tasks for Darrell
    create_task(
        "Send 10 revenue outreach emails",
        "Use the revenue-tracker.md to send personalized emails to HOT leads",
        "todo",
        "boss",
        "high",
        "revenue,outreach"
    )
    
    create_task(
        "Complete 30 min music session",
        "Write or practice - use the music-prep guardrail",
        "backlog",
        "boss",
        "high",
        "music,non-negotiable"
    )
    
    create_task(
        "Review Night Shift PRs",
        "Check clawd repo for PRs built while sleeping",
        "todo",
        "boss",
        "medium",
        "automation,review"
    )
    
    # Tasks for Zeus (AI)
    create_task(
        "Night Shift build (3am)",
        "Create journal entry, refresh revenue tracker, run opportunity sniper",
        "backlog",
        "zeus",
        "high",
        "automation,night-shift"
    )
    
    create_task(
        "Research AI video factory integration",
        "Look into Kling API for batch video generation",
        "backlog",
        "zeus",
        "medium",
        "research,video,ai"
    )
    
    create_task(
        "Create Second Brain concept doc",
        "Document the AI Video Factory concept from Instagram",
        "backlog",
        "zeus",
        "medium",
        "second-brain,concept"
    )
    
    create_task(
        "Fix cron sync issue",
        "OpenClaw API shows 0 jobs but CLI shows 24",
        "done",
        "zeus",
        "medium",
        "automation,bugfix"
    )
    
    create_task(
        "Add drag-and-drop to Mission Control",
        "Enable dragging tasks between columns",
        "inprogress",
        "zeus",
        "high",
        "mission-control,feature"
    )
    
    create_task(
        "Add cron jobs panel to Mission Control",
        "Display scheduled jobs in a slide-out panel",
        "done",
        "zeus",
        "high",
        "mission-control,feature"
    )
    
    print("\nSeeding complete!")

if __name__ == "__main__":
    main()
