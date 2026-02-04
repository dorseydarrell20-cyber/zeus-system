# FRIDAY SETUP: GitHub Repo Workflow

**Date:** 2026-02-06  
**Purpose:** Set up how we build SaaS products

---

## What We're Building

A GitHub-based workflow where:
1. Zeus creates branches and PRs
2. User reviews and approves
3. Merged features go live

---

## Setup Checklist

### 1. Create GitHub Repo
- [ ] Create new repo (e.g., `build-spec-canvas`)
- [ ] Make it private initially
- [ ] Add as remote in workspace

### 2. Configure GitHub Account
- [ ] Connect GitHub account to OpenClaw
- [ ] Set up authentication
- [ ] Test push/pull

### 3. Branch Protection Rules
- [ ] Require PR reviews
- [ ] Require status checks
- [ ] Prevent direct pushes to main

### 4. PR Workflow Training
- [ ] Zeus creates feature branch
- [ ] Zeus opens PR with description
- [ ] User reviews code
- [ ] User approves and merges
- [ ] Branch auto-deletes

---

## Our SaaS Build Workflow

```
Idea → Branch → Build → PR → Review → Merge → Ship
              ↑                              |
              └──────────Feedback────────────┘
```

---

## Reminder Set for Friday

We'll set this up and test with a small feature first.
