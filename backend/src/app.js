import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import routes from './routes/index.js';

const app = express();

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Permite requisições same-origin (ex: Vercel) e ferramentas sem header Origin
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (
        (process.env.VERCEL_URL && origin === `https://${process.env.VERCEL_URL}`) ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
          origin === `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origem não permitida pela política CORS.'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Suporta tanto /api/... quanto fallback sem prefixo em rewrites serverless
app.use('/api', routes);
app.use('/', routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
