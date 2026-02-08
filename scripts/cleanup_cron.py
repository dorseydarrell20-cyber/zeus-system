#!/usr/bin/env python3
"""Clean up duplicate cron jobs from OpenClaw"""

import json
from pathlib import Path

JOBS_FILE = Path(r"C:\Users\Zeus2\.openclaw\cron\jobs.json")

with open(JOBS_FILE, encoding='utf-8') as f:
    data = json.load(f)

# Keep only unique jobs by name + schedule (first occurrence wins)
seen = set()
clean_jobs = []

for job in data['jobs']:
    key = (job['name'], job['schedule']['expr'])
    # Skip America/Chicago duplicates (keep Guatemala or N/A)
    tz = job['schedule'].get('tz', 'N/A')
    if tz == 'America/Chicago':
        continue  # Skip Chicago - we keep Guatemala
    if key in seen:
        continue  # Skip duplicates within same timezone
    seen.add(key)
    clean_jobs.append(job)

data['jobs'] = clean_jobs

with open(JOBS_FILE, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print(f"Cleaned up jobs. Remaining: {len(clean_jobs)}")
for j in clean_jobs:
    print(f"  - {j['name']} @ {j['schedule']['expr']} ({j['schedule'].get('tz','N/A')})")
