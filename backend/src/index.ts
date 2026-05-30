import express from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middleware/requestId';
import { loggerMiddleware } from './middleware/logger';
import { errorHandler } from './middleware/errorHandler';
import studentRoutes from './routes/students';
import taskRoutes from './routes/tasks';

const app = express();
const PORT = process.env.PORT || 3001;

// Core middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(requestIdMiddleware);
app.use(loggerMiddleware);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Routes
app.use('/api/students', studentRoutes);
app.use('/api/tasks', taskRoutes);

// Error handler MUST be last
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
