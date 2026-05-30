# Task 2 — Production Quality, Tests & Observability
## Build Instructions for Claude (Code Editor)

---

## BEFORE YOU START — READ THIS FULLY

This is Task 2 of the take-home assessment. It builds **directly on top of Task 1**. You must:

1. Create a new branch off `main` called `task-2`
2. Do **all** Task 2 work on this branch
3. The branch should be pushed to the same public GitHub repository

```bash
git checkout main
git pull origin main
git checkout -b task-2
```

Do not modify the `main` branch. Task 2 is additive — it improves and extends Task 1 without breaking anything.

---

## WHAT TASK 2 ADDS

Task 2 upgrades the project across four areas:

| Area | What Gets Added |
|------|----------------|
| Backend Logging | Structured Winston logger replacing `console.log` |
| Error Middleware | Already done in Task 1 — enhance with structured log output |
| Backend Integration Tests | Vitest + Supertest covering the two endpoints |
| Frontend Tests | Vitest + React Testing Library covering key components |
| README section | Performance decisions, tradeoffs, test output |

---

## PHASE 1 — Backend: Structured Logging with Winston

### 1.1 — Install Winston

```bash
cd backend
npm install winston
```

### 1.2 — Create `src/lib/logger.ts`

Replace all `console.log` / `console.error` calls in middleware with a structured Winston logger:

```typescript
import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const devFormat = printf(({ level, message, timestamp, requestId, ...meta }) => {
  const rid = requestId ? ` [${requestId}]` : '';
  const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} ${level}${rid}: ${message}${extra}`;
});

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    process.env.NODE_ENV === 'production'
      ? winston.format.json()
      : combine(colorize(), devFormat)
  ),
  transports: [
    new winston.transports.Console(),
  ],
});

export default logger;
```

**Key design decisions to note in README:**
- In production (`NODE_ENV=production`), outputs structured JSON for log aggregation tools (GCP Cloud Logging, Datadog, etc.)
- In development, outputs human-readable colored format
- `requestId` is a first-class field in log entries, enabling distributed tracing

### 1.3 — Update `src/middleware/logger.ts`

Replace the `console.log` with the Winston logger. Import `logger` from `../lib/logger`.

The log entry should include:
- `method`, `url`, `statusCode`, `duration` as structured fields
- `requestId` as a separate field (not embedded in the message string)

```typescript
logger.info('HTTP request', {
  method: req.method,
  url: req.url,
  statusCode: res.statusCode,
  duration: `${Date.now() - start}ms`,
  requestId: req.requestId,
});
```

### 1.4 — Update `src/middleware/errorHandler.ts`

Replace `console.error` with:
```typescript
logger.error('Unhandled error', {
  message: err.message,
  stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
  requestId: req.requestId,
  statusCode,
});
```

---

## PHASE 2 — Backend: Integration Tests with Vitest + Supertest

### 2.1 — Install Test Dependencies

```bash
cd backend
npm install -D vitest supertest @types/supertest
```

### 2.2 — Update `backend/package.json` scripts

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

### 2.3 — Create `backend/vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
  },
});
```

### 2.4 — Refactor `src/index.ts` for Testability

**Critical:** The server must be extractable without auto-starting. Split `index.ts` into two files:

**`src/app.ts`** — Express app setup (no `app.listen`):
```typescript
import express from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middleware/requestId';
import { loggerMiddleware } from './middleware/logger';
import { errorHandler } from './middleware/errorHandler';
import studentRoutes from './routes/students';
import taskRoutes from './routes/tasks';

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);
app.use(loggerMiddleware);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/students', studentRoutes);
app.use('/api/tasks', taskRoutes);
app.use(errorHandler);

export default app;
```

**`src/index.ts`** — Entry point only:
```typescript
import app from './app';

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
```

Tests import from `./app`, not `./index`. This prevents the server from auto-starting during tests.

### 2.5 — Create `src/__tests__/actionCenter.test.ts`

Write **comprehensive** integration tests. Cover all of these cases — do not skip any:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
```

**Test suite: `GET /api/students/:id/action-center`**

Test 1 — Returns 200 with correct shape for stu_001:
- Assert status is 200
- Assert `body.student.id === 'stu_001'`
- Assert `body.student.name === 'Maya Patel'`
- Assert `Array.isArray(body.tasks)` is true
- Assert `Array.isArray(body.messages)` is true
- Assert `typeof body.unreadCount === 'number'`
- Assert `typeof body.urgentTaskCount === 'number'`
- Assert `body.unreadCount` equals the correct count (count messages where `read === false` for stu_001 from mock data — should be 2)

Test 2 — Returns 200 with correct unread count for stu_003:
- Assert `body.unreadCount === 2` (msg_006 and msg_007 are unread for stu_003)

Test 3 — Returns 200 and tasks belong to correct student:
- Assert every task in `body.tasks` has `studentId === 'stu_001'`

Test 4 — Returns 404 for unknown student:
- Request `GET /api/students/stu_999/action-center`
- Assert status is 404
- Assert `body.error === 'Student not found'`
- Assert `body.requestId` exists (is a string)

Test 5 — Response includes `requestId` in error bodies:
- Already covered in Test 4, but explicitly assert `body.requestId` is a non-empty string

**Test suite: `PATCH /api/tasks/:taskId/status`**

Test 6 — Successfully updates task status:
- Send `PATCH /api/tasks/tsk_002/status` with body `{ status: 'completed' }`
- Assert status 200
- Assert `body.status === 'completed'`
- Assert `body.id === 'tsk_002'`
- Assert `body.updatedAt` is a recent ISO string (use `new Date(body.updatedAt)` > some past date)

Test 7 — Returns 400 for invalid status:
- Send `PATCH /api/tasks/tsk_001/status` with body `{ status: 'invalid_value' }`
- Assert status 400
- Assert `body.error === 'Invalid status value'`

Test 8 — Returns 404 for unknown task:
- Send `PATCH /api/tasks/tsk_999/status` with body `{ status: 'completed' }`
- Assert status 404
- Assert `body.error === 'Task not found'`

Test 9 — Updated status is reflected in subsequent GET:
- First PATCH `tsk_004` to `in_progress`
- Then GET `stu_001` action center
- Find `tsk_004` in `body.tasks`
- Assert its `status === 'in_progress'`
- **Important:** Use `beforeEach` to reset the task store to initial state before each test to prevent test pollution

**Test suite: `GET /health`**

Test 10 — Health check returns ok:
- Assert status 200
- Assert `body.status === 'ok'`

### 2.6 — Resetting Store Between Tests

For tests that mutate the task store (Tests 6, 9), you need to reset state. Add a `resetStore` export to `src/data/store.ts`:

```typescript
// Add to store.ts
import { tasks as initialTasks } from './mockData';

export const resetStore = () => {
  taskStore = [...initialTasks];
};
```

In the test file, import `resetStore` and call it in `beforeEach`:

```typescript
import { resetStore } from '../data/store';

beforeEach(() => {
  resetStore();
});
```

---

## PHASE 3 — Frontend: Tests with Vitest + React Testing Library

### 3.1 — Install Test Dependencies

```bash
cd frontend
npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

### 3.2 — `frontend/vitest.config.ts`

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

### 3.3 — `frontend/src/test/setup.ts`

```typescript
import '@testing-library/jest-dom';
```

### 3.4 — Update `frontend/package.json` scripts

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

### 3.5 — Frontend Tests

Write tests in `frontend/src/__tests__/`.

#### Test File 1: `PriorityBadge.test.tsx`

Test that each priority renders the correct label and has the correct CSS classes:

```typescript
import { render, screen } from '@testing-library/react';
import { PriorityBadge } from '../../components/ui/PriorityBadge';

describe('PriorityBadge', () => {
  it('renders "Urgent" for urgent priority', () => {
    render(<PriorityBadge priority="urgent" />);
    expect(screen.getByText('Urgent')).toBeInTheDocument();
  });

  it('applies urgent styling classes', () => {
    const { container } = render(<PriorityBadge priority="urgent" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveClass('bg-red-50', 'text-red-700');
  });

  it('renders "Low" for low priority', () => {
    render(<PriorityBadge priority="low" />);
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('renders all four priority levels without throwing', () => {
    const priorities = ['urgent', 'high', 'medium', 'low'] as const;
    priorities.forEach(priority => {
      expect(() => render(<PriorityBadge priority={priority} />)).not.toThrow();
    });
  });
});
```

#### Test File 2: `EnrollmentBadge.test.tsx`

```typescript
import { render, screen } from '@testing-library/react';
import { EnrollmentBadge } from '../../components/ui/EnrollmentBadge';

describe('EnrollmentBadge', () => {
  it('renders "At Risk" for at_risk status', () => {
    render(<EnrollmentBadge status="at_risk" />);
    expect(screen.getByText('At Risk')).toBeInTheDocument();
  });

  it('renders "Active" for active status', () => {
    render(<EnrollmentBadge status="active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies at_risk styling', () => {
    const { container } = render(<EnrollmentBadge status="at_risk" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveClass('bg-red-50', 'text-red-700');
  });

  it('applies active styling', () => {
    const { container } = render(<EnrollmentBadge status="active" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveClass('bg-emerald-50', 'text-emerald-700');
  });
});
```

#### Test File 3: `StatusSelect.test.tsx`

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusSelect } from '../../components/ui/StatusBadge';

describe('StatusSelect', () => {
  it('renders with current status selected', () => {
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={() => {}} />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('todo');
  });

  it('calls onUpdate with correct arguments when changed', async () => {
    const onUpdate = vi.fn();
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={onUpdate} />);
    const select = screen.getByRole('combobox');
    await userEvent.selectOptions(select, 'completed');
    expect(onUpdate).toHaveBeenCalledWith('tsk_001', 'completed');
  });

  it('is disabled when disabled prop is true', () => {
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={() => {}} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('renders all three status options', () => {
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={() => {}} />);
    expect(screen.getByRole('option', { name: 'To Do' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'In Progress' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Completed' })).toBeInTheDocument();
  });
});
```

#### Test File 4: `useUIStore.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react';
import { useUIStore } from '../../store/useUIStore';

describe('useUIStore', () => {
  it('defaults to stu_001', () => {
    const { result } = renderHook(() => useUIStore());
    expect(result.current.selectedStudentId).toBe('stu_001');
  });

  it('updates selectedStudentId correctly', () => {
    const { result } = renderHook(() => useUIStore());
    act(() => {
      result.current.setSelectedStudentId('stu_002');
    });
    expect(result.current.selectedStudentId).toBe('stu_002');
  });

  it('defaults statusFilter to all', () => {
    const { result } = renderHook(() => useUIStore());
    expect(result.current.statusFilter).toBe('all');
  });

  it('updates statusFilter correctly', () => {
    const { result } = renderHook(() => useUIStore());
    act(() => {
      result.current.setStatusFilter('completed');
    });
    expect(result.current.statusFilter).toBe('completed');
  });
});
```

**Note on Zustand test isolation:** Zustand stores are singletons. If one test changes the store, it bleeds into the next. Add this to `frontend/src/test/setup.ts` to reset store state between tests:

```typescript
import '@testing-library/jest-dom';
import { useUIStore } from '../store/useUIStore';

// Reset Zustand store between tests
beforeEach(() => {
  useUIStore.setState({
    selectedStudentId: 'stu_001',
    statusFilter: 'all',
  });
});
```

---

## PHASE 4 — Run Tests and Capture Output

### 4.1 — Run Backend Tests

```bash
cd backend
npm test
```

All 10 tests should pass. If any fail, fix the implementation — do not skip or comment out tests.

### 4.2 — Run Frontend Tests

```bash
cd frontend
npm test
```

All tests should pass. Fix any issues before proceeding.

### 4.3 — Screenshot or Log

Take a screenshot of both test runs passing. Save as:
- `backend/test-output.png` (or `.txt` with copied terminal output)
- `frontend/test-output.png` (or `.txt`)

Alternatively, if you want to save terminal output as text files:
```bash
cd backend && npm test 2>&1 | tee test-output.txt
cd frontend && npm test 2>&1 | tee test-output.txt
```

---

## PHASE 5 — README Updates

Add the following section to the root `README.md`. **Do not replace the existing README** — append this as a new `## Task 2` section:

```markdown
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
```

---

## PHASE 6 — Final Checklist for Task 2

Before pushing, verify every item:

- [ ] Branch is `task-2` (confirm with `git branch`)
- [ ] Winston logger is installed and used in logger middleware and error handler
- [ ] Log output in terminal shows structured format with requestId
- [ ] `backend/src/app.ts` exists as a separate file from `src/index.ts`
- [ ] `backend/npm test` runs and all 10 tests pass
- [ ] All backend tests use `beforeEach` with `resetStore()` to prevent test pollution
- [ ] `frontend/npm test` runs and all tests pass
- [ ] No TypeScript errors in either folder (`tsc --noEmit`)
- [ ] Test output screenshot or `.txt` saved in `backend/` and `frontend/`
- [ ] README has Task 2 section with performance notes
- [ ] Task 1 functionality is fully intact — verify by running both dev servers

---

## COMMIT INSTRUCTIONS

```bash
git add .
git commit -m "feat: Task 2 — production quality, structured logging, integration & unit tests

- Winston structured logger (JSON in prod, readable in dev) with requestId as first-class field
- Refactored app.ts / index.ts split for Supertest testability
- 10 backend integration tests (Vitest + Supertest): action center shape, unread counts,
  task mutations, 404s, 400s, cache invalidation flow, store reset between tests
- 4 frontend test suites (Vitest + RTL): PriorityBadge, EnrollmentBadge, StatusSelect, useUIStore
- Zustand store reset in test setup to prevent state pollution
- README: performance decisions, caching tradeoffs, logging architecture"

git push origin task-2
```

---

## NOTES FOR REVIEWER (include in PR description)

When creating a PR from `task-2` → `main` on GitHub, use this description:

```
## Task 2 Summary

Built on top of Task 1 (main branch). This branch adds:

**Observability**
- Winston structured logging with requestId threading through all log lines
- Error handler logs with stack trace in dev, clean message in prod

**Testing**
- 10 backend integration tests via Vitest + Supertest
- Full middleware stack tested (not just controllers)
- Store reset pattern for test isolation

**Frontend tests**
- PriorityBadge, EnrollmentBadge, StatusSelect, useUIStore
- Zustand store reset in global test setup

See README → Task 2 section for performance decisions and tradeoffs.
```
