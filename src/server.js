import dotenv from 'dotenv';
dotenv.config();

import { createServer } from 'http';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/error.js';

const PORT = process.env.PORT || 3000;

const app = createApp();

// 404 / error handlers
app.use(notFound);
app.use(errorHandler);

const server = createServer(app);

connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/user_mgmt_otp')
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect MongoDB', err);
    process.exit(1);
  });
