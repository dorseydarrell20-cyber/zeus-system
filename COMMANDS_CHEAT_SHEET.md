# COMMAND CHEAT SHEET

**For:** Darrell (Non-Technical Operator)  
**Last Updated:** 2026-02-03

---

## Git Commands (Version Control)

### What These Do
Git saves snapshots of your code. Think of it like "save points" in a video game.

| What You Want | Command | Plain English |
|---------------|---------|---------------|
| See what changed | `git status` | "What have I changed?" |
| Save changes | `git add .` then `git commit -m "message"` | "Save this version" |
| See history | `git log` | "Show me save points" |
| Undo changes | `git checkout -- .` | "Throw away changes" |
| Pull updates | `git pull` | "Get latest from cloud" |

### Shortcuts (Aliases)
Add these to your shell profile for one-word commands:
```
gs = git status
ga = git add .
gc = git commit -m
gl = git log
gp = git pull
```

---

## Node/npm Commands (Run Code)

### What These Do
Node runs JavaScript. npm installs packages.

| What You Want | Command | Plain English |
|---------------|---------|---------------|
| Run a script | `npm run name` | "Execute this program" |
| Install something | `npm install name` | "Download this tool" |
| Update packages | `npm update` | "Get latest versions" |
| See installed tools | `npm list` | "What do I have?" |
| Check version | `node --version` | "What version am I using?" |

### Shortcuts
```
ni = npm install
nr = npm run
nl = npm list
```

---

## OpenClaw Commands (Your AI Gateway)

### What These Do
OpenClaw controls Zeus and the gateway.

| What You Want | Command | Plain English |
|---------------|---------|---------------|
| Check if Zeus is running | `openclaw gateway status` | "Is gateway online?" |
| Restart Zeus | `openclaw gateway restart` | "Restart gateway" |
| Stop Zeus | `openclaw gateway stop` | "Turn off gateway" |
| Start Zeus | `openclaw gateway start` | "Turn on gateway" |
| Get help | `openclaw help` | "Show commands" |

---

## File & Folder Commands

### What These Do
Navigate and manage files.

| What You Want | Command | Plain English |
|---------------|---------|---------------|
| See what's here | `ls` or `dir` | "List files" |
| Go to folder | `cd foldername` | "Open this folder" |
| Go back | `cd ..` | "Go up one level" |
| See full path | `pwd` | "Where am I?" |
| Make folder | `mkdir name` | "Create new folder" |
| Delete file | `rm filename` | "Delete this file" |

---

## VS Code (Code Editor)

| What You Want | Shortcut | Plain English |
|---------------|----------|---------------|
| Open file | `code filename` | "Open this in VS Code" |
| Open folder | `code .` | "Open current folder" |
| Save | `Ctrl+S` | "Save file" |
| Undo | `Ctrl+Z` | "Undo last action" |
| Find | `Ctrl+F` | "Search in file" |

---

## Browser Commands (Open Links)

| What You Want | Command |
|---------------|---------|
| Open local file | `open filename.html` (Mac) or `start filename.html` (Windows) |
| Open URL | Just paste the URL in browser |

---

## Quick Reference: Daily Tasks

### "What did I change?"
```bash
git status
```

### "Save my work"
```bash
git add .
git commit -m "describe what you did"
```

### "Run Zeus"
```bash
openclaw gateway start
```

### "Check if Zeus is running"
```bash
openclaw gateway status
```

### "Restart Zeus if it's stuck"
```bash
openclaw gateway restart
```

---

## Zeus-Specific Commands

### "Show me all cron jobs"
Check Mission Control or ask Zeus: "What crons are active?"

### "Run a task now"
Ask Zeus to trigger it manually.

### "Add a new cron job"
Tell Zeus: "Add a job for [time] that does [task]"

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Command not found" | Typo or not installed. Check spelling. |
| "Permission denied" | Run as administrator or use `sudo` (Mac/Linux) |
| "File not found" | Wrong path. Use `ls` to see where you are. |
| "Git conflict" | Someone else changed same file. Ask Zeus to resolve. |
| "Port already in use" | Something else is using that port. Restart gateway. |

---

## Copy-Paste Shortcuts

| Action | Mac | Windows |
|--------|-----|---------|
| Copy | `Cmd+C` | `Ctrl+C` |
| Paste | `Cmd+V` | `Ctrl+V` |
| Cut | `Cmd+X` | `Ctrl+X` |
| Select all | `Cmd+A` | `Ctrl+A` |
| Undo | `Cmd+Z` | `Ctrl+Z` |
| Redo | `Cmd+Shift+Z` | `Ctrl+Y` |
| New tab (Terminal) | `Cmd+T` | `Ctrl+T` |
| Close tab (Terminal) | `Cmd+W` | `Ctrl+W` |

---

## Folder Structure Quick Guide

```
C:\Users\Zeus2\clawd\
├── mission-control/     # Your Kanban board
├── logs/               # Cost tracking, system logs
├── docs/               # Documentation
├── memory/             # Daily notes
├── templates/          # Templates
└── [various projects]
```

---

## Asking Zeus

When stuck, just ask:
- "How do I [what you want to do]?"
- "What's the command for [task]?"
- "I got an error: [paste error]"

I'll translate.

---

*Cheat sheet for non-technical operator*
