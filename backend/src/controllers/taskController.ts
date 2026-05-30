import { Request, Response, NextFunction } from 'express';
import { updateTask } from '../data/store';
import { TaskStatus } from '../types';
import { AppError } from '../middleware/errorHandler';
import { cacheDel } from '../lib/redisClient';

const VALID_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed'];

export const patchTaskStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body as { status: TaskStatus };

    if (!VALID_STATUSES.includes(status)) {
      throw new AppError(400, 'Invalid status value');
    }

    const task = updateTask(taskId, status);
    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    // Invalidate this student's action center cache
    await cacheDel(`student:action_center:${task.studentId}`);

    return res.json(task);
  } catch (err) {
    next(err);
  }
};
