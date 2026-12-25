import express, { Application } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import authRouter from './routes/auth.routes';
import userRouter from './routes/user.routes';
import { setupSwagger } from './config/swagger';
import path from 'path';
import { HttpStatusCode } from './types/http-status.code';

const app: Application = express();

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10kb' }));

// Serve uploaded avatars statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Auth routes (no auth required)
app.use('/api/auth', authRouter);

// Protected user routes
app.use('/api/users', userRouter);

// Swagger documentation
setupSwagger(app);

// 404 handler
app.use('*', (req: any, res: any) => {
  res.status(HttpStatusCode.NOT_FOUND).json({ message: 'Route not found' });
});

export default app;
