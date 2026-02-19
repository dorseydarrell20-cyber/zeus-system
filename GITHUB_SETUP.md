# Zeus System - GitHub Repository Setup

## Quick Start

### Option 1: Automated (Recommended)

```bash
node zeus/scripts/github-setup.js
```

Follow the prompts to enter your GitHub Personal Access Token.

**To get a token:**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: "zeus-setup"
4. Permissions: check "repo"
5. Copy the token and paste when prompted

### Option 2: Manual

```powershell
# 1. Create repository on GitHub
# Go to: https://github.com/new
# Name: zeus-system
# Description: AI-orchestrated personal operating system
# Don't check any boxes (no README, no .gitignore)
# Click "Create repository"

# 2. Run these commands
cd C:\Users\Zeus2\clawd
git init
git add -A
git commit -m "Initial commit: Zeus personal OS with Mission Control dashboard"
git branch -M main
git remote add origin https://github.com/darrell/zeus-system.git
git push -u origin main
```

## After Push

Repository will be at: https://github.com/darrell/zeus-system

## For Other Agents

```bash
git clone https://github.com/darrell/zeus-system.git
cd zeus-system
npm install
node zeus/server.js
```

## What's Included

- Mission Control dashboard (HTML/CSS/JS)
- Second Brain search system
- Agent monitoring
- Notion integration
- Daily Brief generator
- All automation scripts
