SKILL_CARD
- Name: Personal OS - Artifact/Tasks/Signals System
- Version: 1.0
- Category: Systems / Personal OS / Agent-Native
- When to use: When building a personal operating system that humans and agents can both use reliably
- Inputs:
  * Artifacts (memory logs, briefs, transcripts, notes, links, PDFs, PRDs)
  * Tasks (status, owner, due, dependencies, acceptance criteria)
  * Signals (incoming content + processed output)
- Outputs:
  * Searchable artifact repository
  * Task management with agent API
  * Signal processing workflow
  * Audit events for everything
- Tools: Next.js, TypeScript, Prisma, PostgreSQL, pgvector, Auth.js
- Preconditions:
  * Next.js project initialized
  * PostgreSQL database available
  * Understanding of dual-surface design (UI + API)
- Steps:
  1. Initialize Next.js project with TypeScript
  2. Set up Prisma schema with core tables
  3. Create artifacts CRUD API + UI
  4. Create tasks CRUD API + Kanban UI
  5. Build events table for audit log
  6. Add dual-surface endpoints (human + agent)
  7. Test with Zeus agent workflow
- Verify checklist:
  * [ ] Artifacts can be created via API and UI
  * [ ] Tasks have status, owner, due, acceptance criteria
  * [ ] Events table logs all CRUD operations
  * [ ] Agent can create tasks from artifacts
  * [ ] Search returns results with citations
  * [ ] Export/import works (no lock-in)
- Variations:
  * V1: Basic CRUD + Kanban + Events
  * V1.5: Signal inbox + RAG citations
  * V2: pgvector semantic search + automations
- Common errors + fixes:
  * "Tasks live elsewhere" → Embed tasks in notes, allow bidirectional linking
  * "Agents can't use it" → Build API-first, UI as thin layer on top
  * "No citations" → Require source linking on all retrievals
  * "Lock-in" → Export everything to markdown/json
- Darrell Taste Hooks:
  * "Pretty dashboard that agents can't use" → Dual-surface from day 1
  * "Flight recorder" → Events table is non-negotiable
  * "Morning Brief integration" → Native support for daily workflows
  * "Cost tracking" → Log every agent run with model + tokens + $
- Snippets/templates:
  * Prisma schema for artifacts/tasks/signals/events
  * Next.js API route template for dual-surface endpoints
  * Signal inbox workflow: paste → classify → extract → act
- Example prompt: "Build v1 of my Personal OS with artifacts, tasks, and events table"
