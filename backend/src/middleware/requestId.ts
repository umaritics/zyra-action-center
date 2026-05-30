import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}

export const requestIdMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  req.requestId = crypto.randomUUID();
  next();
};
