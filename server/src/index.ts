import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import {
  ensureDatabaseExists,
  ensureOrderAccessTokens,
} from './config/database';
import { sequelize } from './models';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import apiRoutes from './routes/api';
import { seedIfEmpty } from './seeders/seed';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CORS_ORIGIN,
  })
);
app.use(express.json());

app.use('/api', apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer(): Promise<void> {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    console.log('[Database] Koneksi MySQL berhasil.');

    await sequelize.sync();
    await ensureOrderAccessTokens();
    console.log('[Database] Sinkronisasi tabel selesai.');

    await seedIfEmpty();

    app.listen(PORT, () => {
      console.log(`[Server] KantinKu API berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Gagal memulai server:', error);
    process.exit(1);
  }
}

startServer();
