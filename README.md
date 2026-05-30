# Zyra Action Center

## Overview

**Zyra Action Center** is a full-stack Counselor Student Action Center built as a take-home assessment for a Full Stack Software Engineer internship. It gives school counselors a unified dashboard to track student tasks, messages, and enrollment status across their case-load.

**Stack:**
- **Backend:** Node.js + Express + TypeScript, Redis cache-aside layer (optional), in-memory mock data store
- **Frontend:** Vite + React + TypeScript, Tailwind CSS (DM Sans / DM Serif Display), TanStack React Query (optimistic updates), Zustand (UI state), Framer Motion (stagger animations)

---

## Project Structure

```
zyra-action-center/
  backend/     Node.js + Express + TypeScript
  frontend/    Vite + React + TypeScript + Tailwind
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Redis (optional — app works fully without it)

### Backend

```bash
cd backend
npm install
npm run dev       # starts on http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

### With Redis (optional)

```bash
redis-server      # or via Docker: docker run -p 6379:6379 redis
```

If Redis is not running, the app falls back gracefully — no configuration needed.

---

## API Contract

```
GET  /api/students/:id/action-center
  → 200: { student, tasks, messages, unreadCount, urgentTaskCount }
  → 404: { error: 'Student not found', requestId, statusCode }

PATCH /api/tasks/:taskId/status
  Body: { status: 'todo' | 'in_progress' | 'completed' }
  → 200: Updated Task object
  → 400: { error: 'Invalid status value', requestId, statusCode }
  → 404: { error: 'Task not found', requestId, statusCode }
```

---

## Architecture Notes

**State separation:** Server state is managed entirely by TanStack React Query — it owns all fetched data, caching, background refetching, and optimistic updates. Zustand manages only lightweight client UI state: the currently selected student ID and the active task status filter. This separation ensures there is no duplication between server and client state, and React Query's cache serves as the single source of truth for data.

**Optimistic updates:** When a counselor changes a task's status via the dropdown, the UI updates instantly through React Query's `onMutate` hook — no loading spinner required. If the PATCH request fails, the previous state is restored via the `onError` rollback. On settle (success or error), the query is invalidated to sync with the backend and ensure consistency.

**Observability:** Every incoming request is assigned a unique UUID via the `requestIdMiddleware`. This ID is attached to `req.requestId` and included in all error JSON responses (`requestId` field) as well as every console log line. This makes it straightforward to trace a specific error across server logs without exposing internal stack traces to clients.

**Redis cache-aside:** The `GET /api/students/:id/action-center` endpoint checks Redis before hitting the in-memory store. A cache hit returns the JSON response instantly. On a `PATCH /api/tasks/:taskId/status`, the relevant cache key (`student:action_center:<studentId>`) is deleted to ensure the next `GET` returns fresh data. If Redis is unavailable at startup, `cacheGet` returns `null` (treated as a cache miss) and `cacheSet`/`cacheDel` are silent no-ops — the app operates at full functionality with no errors or configuration required from reviewers.
