#!/usr/bin/env python3
"""
REVENUE OUTREACH AUTOPILOT
==========================
Builds daily outreach queue from leads, generates email drafts, tracks progress.
Run: python scripts/revenue_outreach.py
"""

import json
import os
from datetime import datetime, timedelta
from pathlib import Path

# Paths
CLAWD_DIR = Path(__file__).parent.parent
LEADS_FILE = CLAWD_DIR / "LEADS_PIPELINE.md"
TRACKER_FILE = CLAWD_DIR / "revenue-tracker.md"

# Email template
EMAIL_TEMPLATE = """Subject: Automate your real estate workflow - free audit

Hi {name},

I noticed your team at {company} handles {pain_point}.

That's hours of manual work every week.

I help real estate agents, property managers, brokerages automate:
- Lead follow-up taking too long
- Missed calls from potential buyers
- Manual listing updates

Most clients save 10+ hours/week with a simple AI automation setup.

Would you be open to a 15-minute call to see if I can help?

Best,
Darrell
"""

def parse_leads():
    """Extract leads from LEADS_PIPELINE.md"""
    with open(LEADS_FILE, encoding='utf-8') as f:
        content = f.read()
    
    leads = []
    current_lead = {}
    
    for line in content.split('\n'):
        # Strip markdown bold syntax
        line_clean = line.replace('**', '').strip()
        
        if line_clean.startswith('### '):
            if current_lead:
                leads.append(current_lead)
            current_lead = {'name': line_clean.replace('### ', '').strip()}
        elif line_clean.startswith('- Contact:'):
            current_lead['contact'] = line_clean.split(':')[1].strip()
        elif line_clean.startswith('- Email:'):
            current_lead['email'] = line_clean.split(':')[1].strip()
        elif line_clean.startswith('- Source:'):
            current_lead['source'] = line_clean.split(':')[1].strip()
        elif line_clean.startswith('- Score:'):
            try:
                score = line_clean.split(':')[1].strip().split('/')[0]
                current_lead['score'] = int(score)
            except:
                pass
    
    if current_lead:
        leads.append(current_lead)
    
    return leads

def load_tracker():
    """Load existing tracker or create new"""
    json_file = TRACKER_FILE.with_suffix('.json')
    if json_file.exists():
        with open(json_file, encoding='utf-8') as f:
            return json.load(f)
    return {
        'last_updated': None,
        'emails_sent': 0,
        'responses': 0,
        'discovery_calls': 0,
        'closed': 0,
        'queue': [],
        'sent_history': []
    }

def save_tracker(data):
    """Save tracker state"""
    data['last_updated'] = datetime.now().isoformat()
    json_file = TRACKER_FILE.with_suffix('.json')
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)

def generate_outreach_queue(leads, tracker):
    """Generate today's outreach queue"""
    sent_emails = {h['email'] for h in tracker.get('sent_history', [])}
    queue = [l for l in leads if l.get('email') and l['email'] not in sent_emails and l.get('score', 0) >= 90]
    return sorted(queue, key=lambda x: x.get('score', 0), reverse=True)[:10]

def generate_daily_report(leads, tracker, queue):
    """Generate markdown report"""
    today = datetime.now().strftime('%Y-%m-%d')
    
    report = f"""# REVENUE TRACKER - {today}

## DAILY METRICS
| Metric | Count |
|--------|-------|
| Emails Sent (Total) | {tracker['emails_sent']} |
| Responses | {tracker['responses']} |
| Discovery Calls | {tracker['discovery_calls']} |
| Closed Clients | {tracker['closed']} |
| **Response Rate** | {f"{(tracker['responses']/tracker['emails_sent']*100):.1f}%" if tracker['emails_sent'] > 0 else "N/A"} |

---

## TODAY'S QUEUE ({len(queue)} leads)

"""
    for i, lead in enumerate(queue, 1):
        report += f"""### {i}. {lead['name']}
- **Contact:** {lead.get('contact', 'N/A')}
- **Email:** {lead['email']}
- **Source:** {lead.get('source', 'N/A')}
- **Score:** {lead.get('score', 'N/A')}/100

**Draft Email:**
```
{EMAIL_TEMPLATE.format(name=lead.get('contact', 'there'), company=lead['name'], pain_point='lead follow-up taking too long')}
```
---
"""
    
    report += f"""
## 📧 SENT HISTORY (Last 5)
"""
    for h in sorted(tracker.get('sent_history', []), key=lambda x: x['date'], reverse=True)[:5]:
        report += f"- {h['date']}: {h['email']} → {h['status']}\n"
    
    report += f"""
---
*Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')} | Run with: `python scripts/revenue_outreach.py`*
"""
    return report

def main():
    print("REVENUE OUTREACH AUTOPILOT")
    print("=" * 40)
    
    leads = parse_leads()
    tracker = load_tracker()
    queue = generate_outreach_queue(leads, tracker)
    
    print(f"Total leads: {len(leads)}")
    print(f"Already sent: {len(tracker.get('sent_history', []))}")
    print(f"Queue ready: {len(queue)}")
    
    report = generate_daily_report(leads, tracker, queue)
    
    with open(TRACKER_FILE, 'w', encoding='utf-8') as f:
        f.write(report)
    
    print(f"\nReport written to: {TRACKER_FILE}")
    print(f"{len(queue)} personalized emails ready to send")

if __name__ == "__main__":
    main()
