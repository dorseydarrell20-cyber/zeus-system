# Signal Inbox MVP - Task Ticket

## Goal
Web inbox for video links → processed into actionable insights applied to goals.

## Scope (MVP)
- [x] Inbox page with link paste + intent labels + note field
- [x] Status workflow: Inbox → Processing → Processed → Archived
- [x] Item page with clean reader + extracted actions
- [x] Archive page searchable by tag/intent
- [x] "Send actions to Mission Control" button (export as markdown)

## Processing Rules
- [x] Always include "Apply-to-Darrell" section (1-3 next actions)
- [x] Assign a relevance score (0-10) and impact rating
- [x] Handle missing transcripts gracefully

## Audit & Cost
- [x] Log URLs accessed
- [x] Log model used + estimated cost per item

## Guardrails
- [x] No deploy without approval (PR created)
- [x] PR with setup steps + README.md

## Files Created
- signal-inbox/server.js - API server + processing logic
- signal-inbox/index.html - Inbox page
- signal-inbox/item.html - Item detail view
- signal-inbox/archive.html - Archive page
- signal-inbox/storage.json - Data storage (auto-created)
- signal-inbox/processing.log - Audit log (auto-created)
- signal-inbox/PROCESSING.md - Processing rules documentation
- signal-inbox/TICKET.md - Task tracking
- signal-inbox/README.md - Setup + screenshots placeholder

## Acceptance Criteria
1. [x] Can paste a YouTube/video link
2. [x] Can select intent (Revenue, Music, Automation, Learning)
3. [x] Processing shows progress indicator
4. [x] Result shows extracted insights + actions
5. [x] Can archive items
6. [x] Can export actions as markdown

## Estimated Build Time
~2 hours for full MVP

## Status: READY FOR REVIEW
