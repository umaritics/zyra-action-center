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
