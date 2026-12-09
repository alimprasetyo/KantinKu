import crypto from 'node:crypto';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { Sequelize } from 'sequelize';

dotenv.config();

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_NAME = process.env.DB_NAME || 'kantinku_db';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';

/**
 * Memastikan database MySQL sudah dibuat sebelum Sequelize terhubung.
 */
export async function ensureDatabaseExists(): Promise<void> {
  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.end();
}

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  logging: false,
  define: {
    underscored: true,
    timestamps: true,
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

/**
 * Memastikan kolom access_token tersedia dan terisi pada tabel orders yang sudah ada.
 */
export async function ensureOrderAccessTokens(): Promise<void> {
  const [columns] = await sequelize.query(
    `SHOW COLUMNS FROM \`orders\` LIKE 'access_token';`
  );

  if (!Array.isArray(columns) || columns.length === 0) {
    await sequelize.query(
      `ALTER TABLE \`orders\` ADD COLUMN \`access_token\` VARCHAR(64) NULL AFTER \`order_code\`;`
    );
  }

  const [rows] = await sequelize.query(
    `SELECT id FROM \`orders\` WHERE \`access_token\` IS NULL OR \`access_token\` = '';`
  );

  if (Array.isArray(rows)) {
    for (const row of rows as Array<{ id: number }>) {
      const token = crypto.randomBytes(24).toString('hex');
      await sequelize.query(
        `UPDATE \`orders\` SET \`access_token\` = :token WHERE id = :id;`,
        { replacements: { token, id: row.id } }
      );
    }
  }

  const [indexes] = await sequelize.query(
    `SHOW INDEX FROM \`orders\` WHERE Column_name = 'access_token';`
  );

  if (!Array.isArray(indexes) || indexes.length === 0) {
    await sequelize.query(
      `ALTER TABLE \`orders\` MODIFY COLUMN \`access_token\` VARCHAR(64) NOT NULL, ADD UNIQUE INDEX \`orders_access_token_unique\` (\`access_token\`);`
    );
  }
}
