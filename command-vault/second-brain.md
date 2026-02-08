# 🧠 Second Brain Commands

*Commands for your personal knowledge management app.*

---

## Command List

| Command | What It Does |
|---------|--------------|
| `npm run dev` | Starts the app for everyday use |
| `npm run build` | Creates a production-ready version |
| `npm run start` | Runs the production version |
| `npm run lint` | Checks code for errors |

---

## npm run dev 🟢 (Most Used)

### What This Is
This command starts your Second Brain app. Think of it like "turning on" the app. It creates a local website that only you can access.

### Why This Is Needed
Without running this, the app doesn't exist. You need it running to view, search, and use your knowledge base.

### Exactly Where to Run It
1. Open PowerShell (Windows key → type "PowerShell" → press Enter)
2. Navigate to the Second Brain folder

### Exactly How to Run It

**Step 1:** Type this command and press Enter:
```
cd second-brain
```
(You're now inside the Second Brain folder)

**Step 2:** Type this command and press Enter:
```
npm run dev
```

**Step 3:** Wait about 5 seconds until you see:
```
Ready in X.Xs
```

**Step 4:** Open your browser and go to:
```
http://localhost:3000
```

### What You Should See If It Worked
- A dark-themed app with a left sidebar
- Folders like "Doctrine," "Systems," "Journal" on the left
- Three buttons at the top: Revenue, Music, Systems

### When to Use It
- Anytime you want to access your Second Brain
- Run it once and leave the window open
- The app stays running as long as you don't close PowerShell

---

## npm run build 📦

### What This Is
This command prepares your app for sharing or deploying online. It optimizes everything and creates a "production" version.

### Why This Is Needed
The "dev" version is for building and testing. The "build" version is faster, smaller, and ready for real use.

### Exactly How to Run It

**Step 1:** Make sure you're in the Second Brain folder:
```
cd second-brain
```

**Step 2:** Type this command and press Enter:
```
npm run build
```

**Step 3:** Wait about 30-60 seconds. You'll see progress bars.

### What You Should See If It Worked
- Text saying "Build completed" or "Compiled successfully"
- A `.next` folder appears in the second-brain directory

### When to Use It
- Before deploying to the internet
- When you want to share your app with others
- Not needed for everyday use

---

## npm run start 🚀

### What This Is
This command runs the "production" (built) version of your app. Faster than dev mode.

### Why This Is Needed
The dev version is slower because it's constantly checking for changes. The production version is optimized and fast.

### Exactly How to Run It

**Step 1:** First, you must have run `npm run build` (see above)

**Step 2:** Type this command and press Enter:
```
npm run start
```

### What You Should See If It Worked
- Text saying the app is running
- A local URL (usually http://localhost:3000)

### When to Use It
- After running `npm run build`
- When you want the fastest possible version
- For demos or sharing locally

---

## npm run lint 🔍

### What This Is
This command checks your code for errors and style issues. Like a spell-checker for code.

### Why This Is Needed
It catches mistakes before they become problems. Keeps your app clean and working.

### Exactly How to Run It

**Step 1:** Make sure you're in the Second Brain folder:
```
cd second-brain
```

**Step 2:** Type this command and press Enter:
```
npm run lint
```

### What You Should See If It Worked
- One of two things:
  - ✅ "No lint errors found" (everything looks good)
  - ⚠️ A list of warnings or errors with line numbers

### When to Use It
- Before committing changes
- If something seems broken
- As part of regular maintenance

---

## 📍 File Locations

| File/Folder | Location |
|-------------|----------|
| Main app folder | `C:\Users\Zeus2\clawd\second-brain` |
| Your notes (docs) | `C:\Users\Zeus2\clawd\second-brain\brain` |
| App configuration | `C:\Users\Zeus2\clawd\second-brain\package.json` |
| Documentation | `C:\Users\Zeus2\clawd\second-brain\README.md` |

---

## 🆘 Troubleshooting

**"command not found"**
- Make sure you ran `cd second-brain` first
- Check for typos (npm, run, dev are all separate words)

**"port already in use"**
- Another program is using port 3000
- Close the other terminal running Second Brain
- Or wait 30 seconds and try again

**App won't load in browser**
- Make sure you see "Ready in X.Xs" in PowerShell
- Check you're going to http://localhost:3000 (not google.com)
- Try closing and reopening the browser

---

*Last updated: January 29, 2026*
