import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import env from '../config/env.js';
import {
  loginSchema,
  passwordChangeSchema,
  profileUpdateSchema,
} from '../utils/validators.js';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  };
}

export async function login(req, res, next) {
  try {
    if (!env.jwtSecret) {
      return res.status(500).json({
        error: 'Server authentication configuration is incomplete (JWT_SECRET missing).',
      });
    }

    const { username, password } = loginSchema.parse(req.body);

    const [rows] = await pool.query(
      'SELECT id, username, email, password_hash, role, full_name, is_active FROM admin_users WHERE username = ? OR email = ? LIMIT 1',
      [username, username]
    );

    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const admin = rows[0];
    if (!admin.is_active) {
      return res.status(403).json({ error: 'This administrator account is disabled.' });
    }

    const validPassword = await bcrypt.compare(password, admin.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    await pool.query('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [admin.id]);

    const token = jwt.sign(
      { sub: admin.id, role: admin.role, username: admin.username },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    res.cookie(env.cookieName, token, getCookieOptions());
    res.json({
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        full_name: admin.full_name,
      },
    });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
  res.json({ message: 'Signed out successfully.' });
}

export function getMe(req, res) {
  res.json({ admin: req.admin });
}

export async function updateProfile(req, res, next) {
  try {
    const data = profileUpdateSchema.parse(req.body);
    await pool.query(
      'UPDATE admin_users SET full_name = ?, email = ? WHERE id = ?',
      [data.full_name, data.email, req.admin.id]
    );
    res.json({
      admin: {
        ...req.admin,
        full_name: data.full_name,
        email: data.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = passwordChangeSchema.parse(req.body);
    const [rows] = await pool.query(
      'SELECT password_hash FROM admin_users WHERE id = ? LIMIT 1',
      [req.admin.id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Administrator account not found.' });
    }

    const matches = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!matches) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE admin_users SET password_hash = ? WHERE id = ?', [
      newHash,
      req.admin.id,
    ]);

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}
