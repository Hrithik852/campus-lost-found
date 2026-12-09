import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import itemRoutes from './routes/item.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import claimRoutes from './routes/claim.routes.js';
import uploadRoutes from './routes/upload.routes.js';

import {
  notFoundHandler,
  errorHandler,
} from './middlewares/error.middleware.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/uploads', uploadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;