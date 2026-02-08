import requests

print('=' * 50)
print('OPERATIONS HUB & BRIEFS PORTAL TEST')
print('=' * 50)

# Test 1: Operations Hub
r = requests.get('http://localhost:3000/operations-hub.html')
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'\n1. Operations Hub:      {status} ({r.status_code})')

# Test 2: Briefs Portal
r = requests.get('http://localhost:3000/index-briefs.html')
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'2. Briefs Portal:      {status} ({r.status_code})')

# Test 3: Briefs Archive
r = requests.get('http://localhost:3000/briefs-archive.html')
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'3. Briefs Archive:     {status} ({r.status_code})')

# Test 4: API - Briefs list
r = requests.get('http://localhost:3000/api/briefs')
briefs = r.json() if r.status_code == 200 else []
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'\n4. /api/briefs:         {status} ({len(briefs)} briefs found)')

# Test 5: API - Specific brief
if briefs:
    r = requests.get(f'http://localhost:3000/api/briefs/{briefs[0]["date"]}')
    status = 'PASS' if r.status_code == 200 else 'FAIL'
    print(f'5. /api/briefs/:date:  {status} ({briefs[0]["date"]})')

# Test 6: Mission Control
r = requests.get('http://localhost:3000/')
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'\n6. Mission Control:     {status} ({r.status_code})')

# Test 7: API - Tasks
r = requests.get('http://localhost:3000/api/tasks')
tasks = r.json() if r.status_code == 200 else []
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'7. /api/tasks:          {status} ({len(tasks)} tasks)')

# Test 8: API - Cron Jobs
r = requests.get('http://localhost:3000/api/cron-jobs')
jobs = r.json() if r.status_code == 200 else []
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'8. /api/cron-jobs:      {status} ({len(jobs)} unique jobs)')

print('\n' + '=' * 50)
print('CRON JOBS SCHEDULED:')
print('=' * 50)
job_names = {}
for job in jobs:
    name = job.get('name', 'Unknown')
    if name not in job_names:
        job_names[name] = job

for name, job in job_names.items():
    schedule = job.get('schedule', {}).get('expr', '?')
    print(f'  - {name:25} @ {schedule}')

print('\n' + '=' * 50)
print('BRIEFS FOUND:')
print('=' * 50)
for brief in briefs:
    print(f'  - {brief["date"]}')

print('\n' + '=' * 50)
print('TEST COMPLETE')
print('=' * 50)
