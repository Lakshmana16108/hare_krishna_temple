import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import env from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../database/seed.sql');

  const [schemaSql, seedSql] = await Promise.all([
    fs.readFile(schemaPath, 'utf8'),
    fs.readFile(seedPath, 'utf8'),
  ]);

  const connectionConfig = {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    charset: 'utf8mb4',
    timezone: '+05:30',
  };

  if (env.db.ssl) {
    connectionConfig.ssl = { rejectUnauthorized: true };
  } else if (env.db.allowPublicKeyRetrieval) {
    connectionConfig.allowPublicKeyRetrieval = true;
  }

  const connection = await mysql.createConnection(connectionConfig);

  try {
    console.log('Executing database schema...');
    await connection.query(schemaSql);

    console.log('Executing bilingual seed data...');
    await connection.query(seedSql);

    const [existingAdmins] = await connection.query(
      `SELECT COUNT(*) AS count FROM ${mysql.escapeId(env.db.database)}.admin_users`
    );

    if (Number(existingAdmins[0].count) === 0) {
      const username = process.env.ADMIN_INITIAL_USERNAME || 'temple_admin';
      const email = process.env.ADMIN_INITIAL_EMAIL || 'admin@harekrishnatirunelveli.org';
      const fullName = process.env.ADMIN_INITIAL_FULLNAME || 'Temple Administrator';
      const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;

      if (!initialPassword || initialPassword === 'ChangeThisStrongPassword123!') {
        console.warn(
          'WARNING: ADMIN_INITIAL_PASSWORD is not customized in backend/.env. Skipping initial admin creation until you set a strong ADMIN_INITIAL_PASSWORD.'
        );
      } else {
        const passwordHash = await bcrypt.hash(initialPassword, 12);
        await connection.query(
          `INSERT INTO ${mysql.escapeId(env.db.database)}.admin_users (username, email, password_hash, role, full_name, is_active) VALUES (?, ?, ?, 'super_admin', ?, TRUE)`,
          [username, email, passwordHash, fullName]
        );
        console.log(`Initial super_admin account created for username: ${username}`);
      }
    }

    console.log('Database initialization completed successfully.');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
