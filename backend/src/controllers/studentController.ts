import { Request, Response, NextFunction } from 'express';
import { getStudents, getTasks, getMessages } from '../data/store';
import { ActionCenterResponse } from '../types';
import { AppError } from '../middleware/errorHandler';
import { cacheGet, cacheSet } from '../lib/redisClient';

export const getActionCenter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Cache-aside: check cache first
    const cacheKey = `student:action_center:${id}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    // Cache miss — build response from store
    const students = getStudents();
    const student = students.find(s => s.id === id);
    if (!student) {
      throw new AppError(404, 'Student not found');
    }

    const allTasks = getTasks();
    const allMessages = getMessages();

    const tasks = allTasks.filter(t => t.studentId === id);
    const messages = allMessages.filter(m => m.studentId === id);

    const unreadCount = messages.filter(m => !m.read).length;
    const urgentTaskCount = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length;

    const response: ActionCenterResponse = {
      student,
      tasks,
      messages,
      unreadCount,
      urgentTaskCount,
    };

    // Store in cache (TTL: 1 hour)
    await cacheSet(cacheKey, JSON.stringify(response));

    return res.json(response);
  } catch (err) {
    next(err);
  }
};
