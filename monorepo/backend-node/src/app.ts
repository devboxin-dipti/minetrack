/**
 * Main application entry point.
 */

import 'express-async-errors';
import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import { routes } from './routes';
import { registerRepositories } from './dependencies/register';
import { sequelize } from './models';

const app: Express = express();

registerRepositories(app);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: config.corsOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(config.uploadPublicPath, express.static(path.resolve(config.uploadDir)));

app.use('/api/v1', routes);

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.use(errorHandler);

const PORT = config.port;

async function bootstrap(): Promise<void> {
  await sequelize.authenticate();
  app.listen(PORT, () => {
    console.log(`Minetrack API listening on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
