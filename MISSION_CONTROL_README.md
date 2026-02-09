# Mission Control - Zeus Dashboard

**URL:** http://localhost:8080

## 🎨 Design Locked In

This dashboard is now configured with:
- **Rihanna B*tch Better Have My Money GIF background**
- **GitHub-inspired UI** (dark mode, glassmorphism)
- **Glass effect** on header, sidebar, and content panels
- **Connected to Zeus briefs** via API

## 📁 Files That Control This Design

| File | Purpose |
|------|---------|
| `mission-control/index.html` | Main dashboard UI |
| `mission-control/config.js` | Background & visual settings |
| `zeus/server.js` | HTTP server + API |

## 🔒 Locking In The Design

**To prevent accidental changes:**

1. **This README exists** - don't delete it
2. **Config is centralized** - all visual settings in `config.js`
3. **Server is auto-starting** - startup shortcut created

## 🎛️ Customizing

### Change the Background GIF
Edit `mission-control/config.js`:
```javascript
backgroundGif: 'YOUR_GIF_URL_HERE',
backgroundOpacity: 0.4,  // 0.1 = very faint, 1.0 = full visible
glassBlur: 15,           // 0 = no blur, 20 = heavy blur
overlayIntensity: 0.75   // 0 = transparent, 1 = solid dark
```

### Find New GIFs
- https://giphy.com
- https://tenor.com

**Important:** Use direct GIF URLs (ends in `.gif`)

## 🚀 Server Commands

```powershell
# Start manually
node C:\Users\Zeus2\zeus\server.js

# Check if running
http://localhost:8080

# Stop all servers
taskkill /F /IM node.exe
```

## 📋 What's Connected

| Feature | Source |
|---------|--------|
| Briefs | `~/zeus/briefs/` |
| Cron Jobs | OpenClaw cron system |
| Tasks | Extracted from briefs |

## ⚠️ Don't Change

- `index.html` - UI structure
- `config.js` - Visual settings
- `server.js` - API routes

If you need changes, edit these files only.
