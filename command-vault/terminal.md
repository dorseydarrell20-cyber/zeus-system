# 💻 Terminal Basics

*Essential commands for navigating and working in the terminal (PowerShell).*

---

## What Is the Terminal?

The terminal (called "PowerShell" on Windows) is a text-based way to control your computer. Instead of clicking folders, you type commands.

**Think of it like:** A direct line to your computer where you tell it exactly what to do.

---

## Essential Commands

| Command | What It Does | Example |
|---------|--------------|---------|
| `cd` | Change folder/directory | `cd desktop` |
| `dir` | List files in current folder | `dir` |
| `cls` | Clear the screen | `cls` |
| `node` | Run a JavaScript script | `node script.js` |

---

## cd - Change Directory 📁

### What This Is
The `cd` command moves you into a folder. It's like double-clicking a folder in File Explorer.

### Why This Is Needed
Most commands only work when you're in the right folder. Before running `npm run dev`, you need to be in the `second-brain` folder first.

### Exactly How to Use It

**Basic usage:**
```
cd foldername
```

**Go into a folder:**
```
cd downloads
```

**Go back up one level:**
```
cd ..
```

**Go to a specific path:**
```
cd C:\Users\Zeus2\clawd\second-brain
```

**Shortcuts:**
- `cd \` goes to the very top (C drive)
- `cd` alone shows where you are

### Examples in Context

| What You Want | Command |
|---------------|---------|
| Go to Second Brain | `cd second-brain` |
| Go to clawd folder | `cd C:\Users\Zeus2\clawd` |
| Go to desktop | `cd desktop` |
| Go back up | `cd ..` |

---

## dir - List Files 📋

### What This Is
The `dir` command shows you all files and folders in your current location. It's like opening a folder and seeing what's inside.

### Why This Is Needed
You need to see what's there before you can work with it. Use `dir` to verify you're in the right place.

### Exactly How to Use It

**Just type:**
```
dir
```

### What You Should See
A list like this:
```
Directory of C:\Users\Zeus2\clawd

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----         1/29/2026  9:00 AM                second-brain
d-----         1/28/2026 11:00 PM                scripts
-a----         1/28/2026 10:00 PM           1500 MEMORY.md
-a----         1/27/2026  3:00 PM           2000 package.json
```

**Understanding the output:**
- `d-----` = folder (directory)
- `-a----` = file
- Left column = name
- Right column = size (for files)

---

## cls - Clear Screen 🧹

### What This Is
The `cls` command wipes the screen clean. It removes all the text you've typed and previous output.

### Why This Is Needed
The screen can get cluttered with old commands and output. `cls` gives you a fresh start.

### Exactly How to Use It

**Just type:**
```
cls
```

### What You Should See
An empty screen, ready for new commands.

---

## node - Run Scripts ⚙️

### What This Is
The `node` command runs JavaScript files. Your automation scripts are JavaScript files that need `node` to run.

### Why This Is Needed
Scripts don't run themselves. You need `node` to execute them.

### Exactly How to Use It

**Run a specific script:**
```
node scripts/daily-brief.js
```

**Run with full path:**
```
node C:\Users\Zeus2\clawd\scripts\daily-brief.js
```

### Examples in Context

| Command | What It Does |
|---------|--------------|
| `node scripts/daily-brief.js` | Runs the daily brief script |
| `node scripts/evening-wrapup.js` | Runs the evening wrap-up script |
| `node scripts/scheduled-runner.js` | Starts the automation runner |

---

## Combining Commands with ;

### What This Is
You can run two commands at once by separating them with a semicolon `;`.

### Why This Is Needed
It saves time. Instead of typing two commands separately, you can do both at once.

### Exactly How to Use It

**Example:**
```
cd second-brain; npm run dev
```

This means:
1. First: `cd second-brain` (go to the folder)
2. Then: `npm run dev` (start the app)

**Both commands run one after another automatically.**

### More Examples

| Command | What Happens |
|---------|--------------|
| `cd scripts; node daily-brief.js` | Go to scripts folder, then run daily brief |
| `cd ..; dir` | Go up one level, then list files |

---

## Common Mistakes to Avoid ❌

### 1. Forgetting to cd first
❌ **Wrong:** `npm run dev` (when not in second-brain folder)
✅ **Right:** `cd second-brain; npm run dev`

### 2. Typos in folder names
❌ **Wrong:** `cd second-bran`
✅ **Right:** `cd second-brain`

### 3. Missing spaces
❌ **Wrong:** `cdsecond-brain`
✅ **Right:** `cd second-brain`

### 4. Wrong slashes (Windows uses backslash)
❌ **Wrong:** `cd C:/Users/Zeus2/clawd`
✅ **Right:** `cd C:\Users\Zeus2\clawd`

---

## Quick Reference Card

| Task | Command |
|------|---------|
| Go to Second Brain | `cd second-brain` |
| Go to clawd folder | `cd C:\Users\Zeus2\clawd` |
| See what's here | `dir` |
| Clear screen | `cls` |
| Run daily brief | `node scripts/daily-brief.js` |
| Run evening wrap-up | `node scripts/evening-wrapup.js` |
| Start automation runner | `node scripts/scheduled-runner.js` |
| Start Second Brain | `cd second-brain; npm run dev` |

---

## 💡 Pro Tips

1. **Tab completion:** Start typing a folder name and press Tab to auto-complete

2. **Up arrow:** Press ↑ to see your previous command (cycle through history)

3. **Ctrl+C:** If a command is stuck, press Ctrl+C to cancel

4. **Full path vs relative:**
   - `node scripts/daily-brief.js` works if you're in `C:\Users\Zeus2\clawd`
   - `node C:\Users\Zeus2\clawd\scripts\daily-brief.js` works from anywhere

5. **You can't break anything:** If you type a wrong command, just try again. The worst that happens is "command not found"

---

## 🆘 Troubleshooting

**"The term 'cd' is not recognized"**
- You're probably not in PowerShell. Open PowerShell first.

**"Cannot find path"**
- The folder doesn't exist or you typed it wrong
- Check with `dir` to see what folders are actually there

**"command not found"**
- Typo in the command
- Missing space
- Wrong folder (you're not in the right place)

**"node is not recognized"**
- Node.js might not be installed
- Try closing and reopening PowerShell

---

*Last updated: January 29, 2026*
