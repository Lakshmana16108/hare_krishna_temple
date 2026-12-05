import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import pool from '../config/db.js';

export async function requireAuth(req, res, next) {
  try {
    if (!env.jwtSecret) {
      return res.status(500).json({
        error: 'Server authentication configuration is incomplete (JWT_SECRET missing).',
      });
    }

    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const [rows] = await pool.query(
      'SELECT id, username, email, role, full_name, is_active FROM admin_users WHERE id = ? LIMIT 1',
      [decoded.sub]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(401).json({ error: 'Invalid or inactive administrator session.' });
    }

    req.admin = rows[0];
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    }
    next(err);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}
