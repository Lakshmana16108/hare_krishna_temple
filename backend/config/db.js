import mysql from 'mysql2/promise';
import env from './env.js';

const poolConfig = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+05:30',
  dateStrings: ['DATE', 'TIME'],
};

if (env.db.ssl) {
  poolConfig.ssl = { rejectUnauthorized: true };
} else if (env.db.allowPublicKeyRetrieval) {
  poolConfig.allowPublicKeyRetrieval = true;
}

const pool = mysql.createPool(poolConfig);

export async function testDbConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
}

export default pool;
