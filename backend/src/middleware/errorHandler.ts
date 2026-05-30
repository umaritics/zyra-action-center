import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : 'Internal server error';

  console.error(`[ERROR] RequestID: ${req.requestId} — ${err.message}`);

  res.status(statusCode).json({
    error: message,
    requestId: req.requestId,
    statusCode,
  });
};
