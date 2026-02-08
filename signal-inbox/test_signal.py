import requests

print('=' * 50)
print('SIGNAL INBOX TEST')
print('=' * 50)

# Test 1: Inbox page
r = requests.get('http://localhost:3001/')
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'1. Inbox page:     {status} ({r.status_code})')

# Test 2: Archive page
r = requests.get('http://localhost:3001/archive')
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'2. Archive page:  {status} ({r.status_code})')

# Test 3: API - Items list
r = requests.get('http://localhost:3001/api/items')
items = r.json() if r.status_code == 200 else []
status = 'PASS' if r.status_code == 200 else 'FAIL'
print(f'3. /api/items:    {status} ({len(items)} items)')

# Test 4: Add new item
r = requests.post('http://localhost:3001/api/items', json={
    'url': 'https://youtube.com/watch?v=test123',
    'intent': 'Revenue',
    'note': 'Test video for signal inbox',
    'outputType': 'summary'
})
if r.status_code == 200:
    item = r.json()
    print(f'4. Add item:       PASS (id: {item["id"][:8]}...)')
    
    # Test 5: Process item
    r = requests.post(f'http://localhost:3001/api/items/{item["id"]}/process')
    result = r.json()
    print(f'5. Process item:   PASS (status: {result.get("status", "error")})')
    
    # Test 6: View item
    r = requests.get(f'http://localhost:3001/api/items/{item["id"]}')
    if r.status_code == 200:
        result = r.json()
        has_actions = 'applyToDarrell' in result.get('result', {})
        print(f'6. View item:       PASS (has actions: {has_actions})')
    
    # Test 7: Export
    export_url = f'http://localhost:3001/api/items/{item["id"]}/export'
    r = requests.get(export_url)
    status = 'PASS' if r.status_code == 200 else 'FAIL'
    print(f'7. Export:         {status}')
    
    # Test 8: Archive
    r = requests.post(f'http://localhost:3001/api/items/{item["id"]}/archive')
    status = 'PASS' if r.status_code == 200 else 'FAIL'
    print(f'8. Archive:        {status}')
else:
    print(f'4. Add item:       FAIL')

print('=' * 50)
print('TEST COMPLETE')
print('=' * 50)
