import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { env } from './config/env.js';
import { requestLogger } from './middleware/logger.js';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler.js';
import { generalLimiter, authLimiter } from './middleware/rateLimiter.js';

const app = express();

// Render sits behind a reverse proxy; trust first hop for correct client IP handling.
app.set('trust proxy', 1);

app.use(
  cors({
    origin: env.corsOrigin === false ? false : env.corsOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(requestLogger);
app.use(generalLimiter);

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'OK',
    data: { status: 'healthy' },
  });
});

app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);
app.use(routes);
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
