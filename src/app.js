import express from 'express';
import path from 'path';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import hpp from 'hpp';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import morgan from 'morgan';
import methodOverride from 'method-override';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';
import { createStrictLimiter, authLimiter, otpVerifyLimiter } from './middleware/rateLimits.js';
import { User } from './models/User.js';

const __dirname = path.dirname(new URL(import.meta.url).pathname);

export function createApp() {
  const app = express();

  // Security + perf
  app.use(helmet());
  app.use(cors({
    origin: process.env.ORIGIN || '*',
    methods: ['GET','POST','PUT','DELETE'],
    allowedHeaders: ['Content-Type']
  }));
  app.use(hpp());
  app.use(mongoSanitize());
  app.use(xss());
  app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(methodOverride('_method'));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('tiny'));

  // Rate limits
  app.use('/api/', createStrictLimiter);
  app.use('/auth/request-otp', authLimiter);
  app.use('/auth/verify-otp', otpVerifyLimiter);

  // API routes
  app.use('/api/users', usersRouter);
  app.use('/auth', authRouter);

  app.get('/', (req, res) => {
    res.json({ message: 'User Management API is running' });
  });

  // 404 handler
  app.use((req, res, next) => {
    res.status(404).json({ error: 'Not Found' });
  });

  return app;
}
