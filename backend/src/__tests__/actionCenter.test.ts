import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import { resetStore } from '../data/store';

beforeEach(() => {
  resetStore();
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/students/:id/action-center
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/students/:id/action-center', () => {
  it('Test 1 — returns 200 with correct shape for stu_001', async () => {
    const res = await request(app).get('/api/students/stu_001/action-center');

    expect(res.status).toBe(200);
    expect(res.body.student.id).toBe('stu_001');
    expect(res.body.student.name).toBe('Maya Patel');
    expect(Array.isArray(res.body.tasks)).toBe(true);
    expect(Array.isArray(res.body.messages)).toBe(true);
    expect(typeof res.body.unreadCount).toBe('number');
    expect(typeof res.body.urgentTaskCount).toBe('number');
    // msg_001 and msg_002 are unread for stu_001
    expect(res.body.unreadCount).toBe(2);
  });

  it('Test 2 — returns 200 with correct unread count for stu_003', async () => {
    const res = await request(app).get('/api/students/stu_003/action-center');

    expect(res.status).toBe(200);
    // msg_006 and msg_007 are unread for stu_003
    expect(res.body.unreadCount).toBe(2);
  });

  it('Test 3 — returns 200 and all tasks belong to the correct student', async () => {
    const res = await request(app).get('/api/students/stu_001/action-center');

    expect(res.status).toBe(200);
    expect(res.body.tasks.length).toBeGreaterThan(0);
    res.body.tasks.forEach((task: { studentId: string }) => {
      expect(task.studentId).toBe('stu_001');
    });
  });

  it('Test 4 — returns 404 for unknown student', async () => {
    const res = await request(app).get('/api/students/stu_999/action-center');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Student not found');
    expect(typeof res.body.requestId).toBe('string');
  });

  it('Test 5 — error body includes a non-empty requestId string', async () => {
    const res = await request(app).get('/api/students/stu_999/action-center');

    expect(res.status).toBe(404);
    expect(res.body.requestId).toBeTruthy();
    expect(typeof res.body.requestId).toBe('string');
    expect(res.body.requestId.length).toBeGreaterThan(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/tasks/:taskId/status
// ─────────────────────────────────────────────────────────────────────────────

describe('PATCH /api/tasks/:taskId/status', () => {
  it('Test 6 — successfully updates task status to completed', async () => {
    const res = await request(app)
      .patch('/api/tasks/tsk_002/status')
      .send({ status: 'completed' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('completed');
    expect(res.body.id).toBe('tsk_002');
    // updatedAt should be a recent ISO string
    const updatedAt = new Date(res.body.updatedAt);
    expect(updatedAt > new Date('2026-01-01')).toBe(true);
  });

  it('Test 7 — returns 400 for invalid status value', async () => {
    const res = await request(app)
      .patch('/api/tasks/tsk_001/status')
      .send({ status: 'invalid_value' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid status value');
  });

  it('Test 8 — returns 404 for unknown task', async () => {
    const res = await request(app)
      .patch('/api/tasks/tsk_999/status')
      .send({ status: 'completed' });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Task not found');
  });

  it('Test 9 — updated status is reflected in subsequent GET', async () => {
    // First: PATCH tsk_004 to in_progress
    const patchRes = await request(app)
      .patch('/api/tasks/tsk_004/status')
      .send({ status: 'in_progress' });
    expect(patchRes.status).toBe(200);

    // Then: GET stu_001 action center
    const getRes = await request(app).get('/api/students/stu_001/action-center');
    expect(getRes.status).toBe(200);

    // Find tsk_004 in tasks
    const tsk004 = getRes.body.tasks.find((t: { id: string }) => t.id === 'tsk_004');
    expect(tsk004).toBeDefined();
    expect(tsk004.status).toBe('in_progress');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /health
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('Test 10 — health check returns ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
