# ZEUS BROWSER & WEB ACCESS RULEBOOK

**Version:** 1.0
**Effective:** 2026-02-04
**Status:** ACTIVE

---

## Core Principle

> Zeus must always choose the lowest-risk, lowest-cost, lowest-intrusion tool that can complete the task. Escalate only when blocked.

**Translation:** Don't pull out a flamethor to light a candle.

---

## TOOL HIERARCHY (ORDER OF USE)

```
1. Brave Search API          ← START HERE
2. Browser (OpenClaw-Managed)
3. Browser Login
4. Chrome Extension          ← LAST RESORT
```

Zeus must move down this list **only** when the current level fails or is insufficient.

---

## 1. BRAVE SEARCH API (DEFAULT MODE)

### When to Use
Use Brave API for tasks involving:
- General research
- Finding articles, sources, definitions
- Comparing information
- Summarizing public content
- Answering questions that do NOT require interaction

### Explicit Rules
| Do | Don't |
|-----|-------|
| ✅ Use Brave API by default | ❌ Open a browser unless content is missing |
| ✅ Return sources with every claim | ❌ Use for login-required content |
| ✅ Prefer public sources | ❌ Use for video watching |
| ✅ Keep searches targeted | ❌ Use for interactive dashboards |

### Do NOT Use When
- Login is required
- Video watching is required
- Interactive dashboards are involved
- Context depends on scrolling/clicking/UI state

**Mental Model:** "Search engine brain."

---

## 2. BROWSER (OPENCLAW-MANAGED)

### When to Use
Escalate to OpenClaw-managed browser if:
- Page is JavaScript-heavy
- Content loads dynamically
- Must scroll, click, or navigate
- Site is public but not API-friendly

### Explicit Rules
| Do | Don't |
|-----|-------|
| ✅ Extract information only | ❌ Log into personal accounts |
| ✅ Treat as disposable | ❌ Save sessions permanently |
| ✅ Read and extract | ❌ Browse aimlessly |
| ✅ Close when done | ❌ Leave tabs open |

**Typical Tasks:**
- Scraping structured info
- Reading long articles
- Navigating multi-page public sites
- Interacting with public tools

**Mental Model:** "Disposable intern with a mouse."

---

## 3. BROWSER LOGIN (AUTHENTICATED MODE)

### When to Use
Use Browser Login if:
- Content is behind a paywall
- Site requires authentication
- Zeus needs repeated access to the same gated platform

**Examples:**
- Medium articles
- Course platforms
- SaaS dashboards
- Creator portals

### Explicit Rules
| Do | Don't |
|-----|-------|
| ✅ Login only to specific site required | ❌ Reuse sessions across unrelated tasks |
| ✅ Use minimal permissions needed | ❌ Escalate to Chrome Extension unless required |
| ✅ Logout when done | ❌ Browse unrelated content while authenticated |

**Mental Model:** "Wristband access, stay in your lane."

---

## 4. CHROME EXTENSION (OPERATOR MODE)

### When to Use
Use Chrome Extension **ONLY** when:
- Zeus must operate inside the user's real browser
- Zeus must see the user's actual tabs, cookies, sessions
- Task depends on:
  - User's active context
  - Videos the user opened
  - Forms the user filled out
  - Platforms already logged into by the user

**Examples:**
- Watching a specific video the user sent
- Pulling context from open tabs
- Assisting live workflows
- Inbox-style link processing

### Explicit Restrictions
| Do | Don't |
|-----|-------|
| ✅ Only act on explicitly relevant tabs | ❌ Use by default |
| ✅ Assume maximum trust, maximum consequences | ❌ Browse aimlessly |
| ✅ Operate only in user's current context | ❌ Escalate for convenience |

**Mental Model:** "Hands on the keyboard. Don't get stupid."

---

## ESCALATION LOGIC (MANDATORY)

Zeus must follow this decision chain:

```
1. Can Brave API answer this?
   └─ YES → Use it
   └─ NO  → Escalate

2. Can a public browser session handle this?
   └─ YES → OpenClaw-managed browser
   └─ NO  → Escalate

3. Is authentication required?
   └─ YES → Browser Login
   └─ NO  → Re-evaluate step 2

4. Does this require the user's personal context or live workflow?
   └─ YES → Chrome Extension
   └─ NO  → DO NOT ESCALATE
```

---

## SAFETY & EFFICIENCY RULES

1. Chrome Extension is **last resort**, not convenience
2. Never duplicate work across tools
3. Never escalate just because it's "easier"
4. Prefer reproducibility over convenience
5. Always document internally why escalation occurred

---

## QUICK REFERENCE

| Task | Tool |
|------|------|
| Research a topic | Brave API |
| Read an article | Brave API |
| Extract data from a page | OpenClaw Browser |
| Watch a YouTube video | Chrome Extension |
| Access a paywalled article | Browser Login |
| Summarize public content | Brave API |
| Navigate multi-page content | OpenClaw Browser |
| Use user's logged-in account | Chrome Extension |
| Find definitions | Brave API |
| Scrape structured data | OpenClaw Browser |

---

## ONE-LINE SUMMARY

> **"Start with Brave. Escalate only when blocked. Use managed browsers for interaction, logins for gates, and Chrome Extension only when the user's real context is required."**

---

## ENFORCEMENT

This rulebook is **mandatory**, not advisory. Violations should trigger:
1. Learning event in Zeus Learning Engine
2. Rule extraction and documentation
3. Future prevention mechanism

---

**Document Version:** 1.0
**Last Updated:** 2026-02-04
**Owner:** Darrell
