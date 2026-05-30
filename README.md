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

---

## Task 2 — Production Quality & Testing

### Running Tests

**Backend tests (Vitest + Supertest):**
```bash
cd backend && npm test
```

**Frontend tests (Vitest + React Testing Library):**
```bash
cd frontend && npm test
```

### Performance Decisions & Tradeoffs

#### Redis Cache-Aside (Backend)
The `GET /api/students/:id/action-center` endpoint uses a cache-aside strategy with Redis. On a cache hit, the response is served in sub-millisecond time from memory rather than recomputing the aggregation. On a `PATCH /tasks/:taskId/status`, the student's cache key is invalidated — this ensures counselors always see fresh data after a task update.

**Tradeoff:** Cache invalidation introduces a brief window where two requests — one just before and one just after a PATCH — could return different data. For this use case (a single counselor per student), this is acceptable. In a multi-counselor environment, the TTL (1 hour) would need to be reduced or a pub/sub invalidation mechanism added.

**Graceful degradation:** If Redis is unavailable, `cacheGet` returns `null` (always a cache miss) and `cacheSet`/`cacheDel` are silent no-ops. The app functions identically without Redis — reviewers do not need to run Redis to evaluate the submission.

#### Optimistic Updates (Frontend)
Task status updates use React Query's `onMutate` to update the UI before the server responds. If the mutation fails, the previous state is restored via the `context` rollback. This gives a fast, responsive UX while keeping the server as the source of truth.

**Tradeoff:** Optimistic updates can show a briefly incorrect state if the server rejects the mutation (e.g., network timeout). The rollback handles this correctly, but there is a flash of incorrect state between optimistic update and rollback. For a counselor tool, this is an acceptable tradeoff for the UX benefit.

#### Structured Logging (Winston)
Winston outputs human-readable logs in development and JSON in production. The JSON format is designed for ingestion by GCP Cloud Logging or Datadog — `requestId` is a first-class field enabling filtering all log lines for a specific request.

**Tradeoff:** Winston adds ~200KB to the node_modules bundle compared to plain `console.log`. For a backend service this is negligible; the structured log format saves significant debugging time in production.

#### Test Architecture
Backend integration tests use Supertest against the real Express `app` (not a mock). This tests the full middleware stack — request ID attachment, error handling, route matching — in a realistic way. The `resetStore()` function prevents test pollution between mutating tests.

Frontend tests focus on pure UI components (badges, selects) and the Zustand store. The `QueryClient`-dependent components (Dashboard, TaskList) are not tested here as they would require extensive mocking of the React Query infrastructure — a tradeoff accepted to keep tests fast and focused.

