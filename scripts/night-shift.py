#!/usr/bin/env python3
"""
NIGHT SHIFT - Proactive Build System
=====================================
Runs at 3am daily. Builds PRs, refreshes revenue tracker, creates docs.
"""

import subprocess
import sys
from datetime import datetime

# Hard-coded paths for reliability
WORKSPACE = r"C:\Users\Zeus2\clawd"
SCRIPTS_DIR = r"C:\Users\Zeus2\clawd\scripts"

def run_command(cmd, description):
    """Run a command and log output"""
    print(f"\n{'='*50}")
    print(f"STEP: {description}")
    print('='*50)
    
    if cmd.endswith('.py'):
        script_full = f"{SCRIPTS_DIR}\\{cmd.split('/')[-1]}"
        cmd_list = ['python', script_full]
    elif cmd.endswith('.js'):
        script_full = f"{SCRIPTS_DIR}\\{cmd.split('/')[-1]}"
        cmd_list = ['node', script_full]
    else:
        script_full = cmd
        cmd_list = cmd
    
    result = subprocess.run(cmd_list, cwd=WORKSPACE, capture_output=False)
    return result.returncode == 0

def main():
    print(f"\n{'='*60}")
    print("NIGHT SHIFT - Starting build")
    print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Workspace: {WORKSPACE}")
    print('='*60)
    
    # Step 1: Create journal entry
    print("\n[1/5] Creating journal entry...")
    run_command('scripts/night_shift_journal.py', 'Create journal entry')
    
    # Step 2: Refresh revenue outreach queue
    print("\n[2/5] Refreshing revenue outreach...")
    run_command('scripts/revenue_outreach.py', 'Refresh revenue tracker')
    
    # Step 3: Run opportunity sniper (research)
    print("\n[3/5] Running opportunity research...")
    run_command('scripts/opportunity-sniper.js', 'Opportunity sniper')
    
    # Step 4: Update progress/ship log
    print("\n[4/5] Updating ship log...")
    run_command('scripts/daily-summary.js', 'Daily summary')
    
    # Step 5: Log music session (check if done today)
    print("\n[5/5] Checking music session...")
    run_command('scripts/music_tracker.py --stats', 'Music tracker check')
    
    print(f"\n{'='*20}")
    print("NIGHT SHIFT - Complete")
    print(f"Next run: Tomorrow 3 AM")
    print('='*20)

if __name__ == "__main__":
    main()
