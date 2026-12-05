import bcrypt from 'bcrypt';
import fs from 'fs/promises';
import path from 'path';
import pool from '../config/db.js';
import { uploadsDir } from '../middleware/upload.js';
import { formatTimeDisplay, normalizeTimeForDb, slugify } from '../utils/time.js';
import {
  announcementSchema,
  contactUpdateSchema,
  createAdminSchema,
  darshanUpdateSchema,
  festivalSchema,
  prabhupadaUpdateSchema,
  spiritualClassSchema,
  sundayProgramSchema,
  sundayReorderSchema,
  translationsBatchSchema,
} from '../utils/validators.js';

export async function getOverview(_req, res, next) {
  try {
    const [
      [darshanRows],
      [sundayCount],
      [festivalStats],
      [classCount],
      [announcementCount],
      [mediaCount],
      [recentFestivals],
      [recentAnnouncements],
    ] = await Promise.all([
      pool.query(
        "SELECT session_key, start_time, end_time, is_active FROM darshan_timings ORDER BY FIELD(session_key, 'morning', 'evening')"
      ),
      pool.query('SELECT COUNT(*) AS total FROM sunday_programs WHERE is_active = TRUE'),
      pool.query(
        'SELECT COUNT(*) AS total, SUM(CASE WHEN is_published = TRUE THEN 1 ELSE 0 END) AS published FROM festivals'
      ),
      pool.query('SELECT COUNT(*) AS total FROM spiritual_classes WHERE is_published = TRUE'),
      pool.query('SELECT COUNT(*) AS total FROM announcements WHERE is_published = TRUE'),
      pool.query('SELECT COUNT(*) AS total FROM media_assets'),
      pool.query(
        'SELECT id, name_en, festival_date, is_published FROM festivals ORDER BY festival_date DESC LIMIT 5'
      ),
      pool.query(
        'SELECT id, title_en, priority, is_published, created_at FROM announcements ORDER BY created_at DESC LIMIT 5'
      ),
    ]);

    res.json({
      stats: {
        sundayPrograms: Number(sundayCount[0]?.total || 0),
        totalFestivals: Number(festivalStats[0]?.total || 0),
        publishedFestivals: Number(festivalStats[0]?.published || 0),
        activeClasses: Number(classCount[0]?.total || 0),
        activeAnnouncements: Number(announcementCount[0]?.total || 0),
        mediaAssets: Number(mediaCount[0]?.total || 0),
      },
      darshan: darshanRows.map((row) => ({
        ...row,
        start_time_formatted: formatTimeDisplay(row.start_time),
        end_time_formatted: formatTimeDisplay(row.end_time),
      })),
      recentFestivals,
      recentAnnouncements,
    });
  } catch (err) {
    next(err);
  }
}

// --- Darshan ---
export async function getAdminDarshan(_req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM darshan_timings ORDER BY FIELD(session_key, 'morning', 'evening')"
    );
    res.json({
      timings: rows.map((row) => ({
        ...row,
        is_active: Boolean(row.is_active),
        start_time_formatted: formatTimeDisplay(row.start_time),
        end_time_formatted: formatTimeDisplay(row.end_time),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminDarshan(req, res, next) {
  try {
    const { sessionKey } = req.params;
    if (sessionKey !== 'morning' && sessionKey !== 'evening') {
      return res.status(400).json({ error: 'Invalid darshan session key.' });
    }

    const data = darshanUpdateSchema.parse(req.body);
    const startTime = normalizeTimeForDb(data.start_time);
    const endTime = normalizeTimeForDb(data.end_time);

    if (!startTime || !endTime) {
      return res.status(400).json({ error: 'Invalid time format.' });
    }
    if (startTime >= endTime) {
      return res.status(400).json({ error: 'End time must be after start time.' });
    }

    await pool.query(
      'UPDATE darshan_timings SET title_en = ?, title_ta = ?, start_time = ?, end_time = ?, note_en = ?, note_ta = ?, is_active = ? WHERE session_key = ?',
      [
        data.title_en,
        data.title_ta,
        startTime,
        endTime,
        data.note_en ?? null,
        data.note_ta ?? null,
        data.is_active !== undefined ? data.is_active : true,
        sessionKey,
      ]
    );

    const [updated] = await pool.query(
      'SELECT * FROM darshan_timings WHERE session_key = ? LIMIT 1',
      [sessionKey]
    );
    res.json({
      timing: {
        ...updated[0],
        is_active: Boolean(updated[0].is_active),
        start_time_formatted: formatTimeDisplay(updated[0].start_time),
        end_time_formatted: formatTimeDisplay(updated[0].end_time),
      },
    });
  } catch (err) {
    next(err);
  }
}

// --- Sunday Love Feast ---
export async function getAdminSundayPrograms(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM sunday_programs ORDER BY section ASC, sort_order ASC, program_time ASC'
    );
    res.json({
      programs: rows.map((row) => ({
        ...row,
        is_prasadam: Boolean(row.is_prasadam),
        is_active: Boolean(row.is_active),
        program_time_formatted: formatTimeDisplay(row.program_time),
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function createSundayProgram(req, res, next) {
  try {
    const data = sundayProgramSchema.parse(req.body);
    const programTime = normalizeTimeForDb(data.program_time);
    const [result] = await pool.query(
      'INSERT INTO sunday_programs (section, program_time, title_en, title_ta, description_en, description_ta, is_prasadam, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        data.section,
        programTime,
        data.title_en,
        data.title_ta,
        data.description_en || null,
        data.description_ta || null,
        data.is_prasadam,
        data.sort_order,
        data.is_active,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM sunday_programs WHERE id = ?', [result.insertId]);
    res.status(201).json({
      program: {
        ...rows[0],
        is_prasadam: Boolean(rows[0].is_prasadam),
        is_active: Boolean(rows[0].is_active),
        program_time_formatted: formatTimeDisplay(rows[0].program_time),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSundayProgram(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = sundayProgramSchema.parse(req.body);
    const programTime = normalizeTimeForDb(data.program_time);

    const [result] = await pool.query(
      'UPDATE sunday_programs SET section = ?, program_time = ?, title_en = ?, title_ta = ?, description_en = ?, description_ta = ?, is_prasadam = ?, sort_order = ?, is_active = ? WHERE id = ?',
      [
        data.section,
        programTime,
        data.title_en,
        data.title_ta,
        data.description_en || null,
        data.description_ta || null,
        data.is_prasadam,
        data.sort_order,
        data.is_active,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Sunday program item not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM sunday_programs WHERE id = ?', [id]);
    res.json({
      program: {
        ...rows[0],
        is_prasadam: Boolean(rows[0].is_prasadam),
        is_active: Boolean(rows[0].is_active),
        program_time_formatted: formatTimeDisplay(rows[0].program_time),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteSundayProgram(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM sunday_programs WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Sunday program item not found.' });
    }
    res.json({ message: 'Sunday program item deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function reorderSundayPrograms(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { items } = sundayReorderSchema.parse(req.body);
    await conn.beginTransaction();
    for (const item of items) {
      await conn.query('UPDATE sunday_programs SET sort_order = ? WHERE id = ?', [
        item.sort_order,
        item.id,
      ]);
    }
    await conn.commit();
    res.json({ message: 'Schedule order updated.' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

// --- Festivals ---
export async function getAdminFestivals(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM festivals ORDER BY festival_date DESC');
    res.json({
      festivals: rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function createFestival(req, res, next) {
  try {
    const data = festivalSchema.parse(req.body);
    const baseSlug = slugify(data.name_en) || 'festival';
    const slug = `${baseSlug}-${data.festival_date}`;

    const [result] = await pool.query(
      'INSERT INTO festivals (slug, name_en, name_ta, festival_date, end_date, image_url, description_en, description_ta, special_program_en, special_program_ta, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        slug,
        data.name_en,
        data.name_ta,
        data.festival_date,
        data.end_date || null,
        data.image_url || null,
        data.description_en,
        data.description_ta,
        data.special_program_en || null,
        data.special_program_ta || null,
        data.is_published,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM festivals WHERE id = ?', [result.insertId]);
    res.status(201).json({
      festival: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateFestival(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = festivalSchema.parse(req.body);

    const [result] = await pool.query(
      'UPDATE festivals SET name_en = ?, name_ta = ?, festival_date = ?, end_date = ?, image_url = ?, description_en = ?, description_ta = ?, special_program_en = ?, special_program_ta = ?, is_published = ? WHERE id = ?',
      [
        data.name_en,
        data.name_ta,
        data.festival_date,
        data.end_date || null,
        data.image_url || null,
        data.description_en,
        data.description_ta,
        data.special_program_en || null,
        data.special_program_ta || null,
        data.is_published,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Festival not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM festivals WHERE id = ?', [id]);
    res.json({
      festival: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleFestivalPublish(req, res, next) {
  try {
    const id = Number(req.params.id);
    const isPublished = Boolean(req.body?.is_published);
    const [result] = await pool.query(
      'UPDATE festivals SET is_published = ? WHERE id = ?',
      [isPublished, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Festival not found.' });
    }
    res.json({ id, is_published: isPublished });
  } catch (err) {
    next(err);
  }
}

export async function deleteFestival(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM festivals WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Festival not found.' });
    }
    res.json({ message: 'Festival deleted.' });
  } catch (err) {
    next(err);
  }
}

// --- Spiritual Classes ---
export async function getAdminClasses(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM spiritual_classes ORDER BY sort_order ASC, id ASC'
    );
    res.json({
      classes: rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function createClass(req, res, next) {
  try {
    const data = spiritualClassSchema.parse(req.body);
    const [result] = await pool.query(
      'INSERT INTO spiritual_classes (title_en, title_ta, category, description_en, description_ta, schedule_day_en, schedule_day_ta, schedule_time, teacher_name_en, teacher_name_ta, is_published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        data.title_en,
        data.title_ta,
        data.category,
        data.description_en,
        data.description_ta,
        data.schedule_day_en || null,
        data.schedule_day_ta || null,
        data.schedule_time || null,
        data.teacher_name_en || null,
        data.teacher_name_ta || null,
        data.is_published,
        data.sort_order,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM spiritual_classes WHERE id = ?', [result.insertId]);
    res.status(201).json({
      spiritualClass: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateClass(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = spiritualClassSchema.parse(req.body);
    const [result] = await pool.query(
      'UPDATE spiritual_classes SET title_en = ?, title_ta = ?, category = ?, description_en = ?, description_ta = ?, schedule_day_en = ?, schedule_day_ta = ?, schedule_time = ?, teacher_name_en = ?, teacher_name_ta = ?, is_published = ?, sort_order = ? WHERE id = ?',
      [
        data.title_en,
        data.title_ta,
        data.category,
        data.description_en,
        data.description_ta,
        data.schedule_day_en || null,
        data.schedule_day_ta || null,
        data.schedule_time || null,
        data.teacher_name_en || null,
        data.teacher_name_ta || null,
        data.is_published,
        data.sort_order,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Spiritual class not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM spiritual_classes WHERE id = ?', [id]);
    res.json({
      spiritualClass: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteClass(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM spiritual_classes WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Spiritual class not found.' });
    }
    res.json({ message: 'Spiritual class deleted.' });
  } catch (err) {
    next(err);
  }
}

// --- Announcements ---
export async function getAdminAnnouncements(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM announcements ORDER BY created_at DESC');
    res.json({
      announcements: rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function createAnnouncement(req, res, next) {
  try {
    const data = announcementSchema.parse(req.body);
    const [result] = await pool.query(
      'INSERT INTO announcements (title_en, title_ta, body_en, body_ta, priority, is_published, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        data.title_en,
        data.title_ta,
        data.body_en,
        data.body_ta,
        data.priority,
        data.is_published,
        data.expires_at || null,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM announcements WHERE id = ?', [result.insertId]);
    res.status(201).json({
      announcement: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAnnouncement(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = announcementSchema.parse(req.body);
    const [result] = await pool.query(
      'UPDATE announcements SET title_en = ?, title_ta = ?, body_en = ?, body_ta = ?, priority = ?, is_published = ?, expires_at = ? WHERE id = ?',
      [
        data.title_en,
        data.title_ta,
        data.body_en,
        data.body_ta,
        data.priority,
        data.is_published,
        data.expires_at || null,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM announcements WHERE id = ?', [id]);
    res.json({
      announcement: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAnnouncement(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM announcements WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    res.json({ message: 'Announcement deleted.' });
  } catch (err) {
    next(err);
  }
}

// --- Srila Prabhupada Content (language-safe partial updates) ---
export async function getAdminPrabhupada(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM prabhupada_content WHERE id = 1 LIMIT 1');
    res.json({
      content: rows[0] ? { ...rows[0], is_published: Boolean(rows[0].is_published) } : null,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminPrabhupada(req, res, next) {
  try {
    const data = prabhupadaUpdateSchema.parse(req.body);
    const allowedFields = [
      'subtitle_en',
      'subtitle_ta',
      'heading_en',
      'heading_ta',
      'biography_en',
      'biography_ta',
      'portrait_url',
      'is_published',
    ];

    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(data[field]);
      }
    }

    if (!updates.length) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    await pool.query(
      `UPDATE prabhupada_content SET ${updates.join(', ')} WHERE id = 1`,
      values
    );

    const [rows] = await pool.query('SELECT * FROM prabhupada_content WHERE id = 1 LIMIT 1');
    res.json({
      content: { ...rows[0], is_published: Boolean(rows[0].is_published) },
    });
  } catch (err) {
    next(err);
  }
}

// --- Temple Contact Details ---
export async function getAdminContact(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_details WHERE id = 1 LIMIT 1');
    res.json({ contact: rows[0] || null });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminContact(req, res, next) {
  try {
    const data = contactUpdateSchema.parse(req.body);
    await pool.query(
      `UPDATE contact_details SET
        temple_name_en = ?, temple_name_ta = ?,
        address_line1_en = ?, address_line1_ta = ?,
        city_en = ?, city_ta = ?,
        state_en = ?, state_ta = ?,
        postal_code = ?,
        country_en = ?, country_ta = ?,
        phone_primary = ?, phone_secondary = ?,
        whatsapp_number = ?, email = ?
      WHERE id = 1`,
      [
        data.temple_name_en,
        data.temple_name_ta,
        data.address_line1_en,
        data.address_line1_ta,
        data.city_en,
        data.city_ta,
        data.state_en,
        data.state_ta,
        data.postal_code,
        data.country_en,
        data.country_ta,
        data.phone_primary,
        data.phone_secondary || null,
        data.whatsapp_number || null,
        data.email || null,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM contact_details WHERE id = 1 LIMIT 1');
    res.json({ contact: rows[0] });
  } catch (err) {
    next(err);
  }
}

// --- Editable Website Language Content ---
export async function getAdminTranslations(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM site_translations ORDER BY section ASC, content_key ASC'
    );
    res.json({ translations: rows });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminTranslations(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { items } = translationsBatchSchema.parse(req.body);
    await conn.beginTransaction();
    for (const item of items) {
      await conn.query(
        `INSERT INTO site_translations (content_key, section, value_en, value_ta)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE section = VALUES(section), value_en = VALUES(value_en), value_ta = VALUES(value_ta)`,
        [item.content_key, item.section, item.value_en, item.value_ta]
      );
    }
    await conn.commit();
    const [rows] = await pool.query(
      'SELECT * FROM site_translations ORDER BY section ASC, content_key ASC'
    );
    res.json({ translations: rows });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

// --- Image / Media Management ---
export async function getAdminMedia(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM media_assets ORDER BY is_protected DESC, created_at DESC');
    res.json({
      assets: rows.map((r) => ({ ...r, is_protected: Boolean(r.is_protected) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadMediaAsset(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a valid image file to upload.' });
    }

    const title = String(req.body.title || req.file.originalname).trim().slice(0, 255);
    const allowedCategories = ['deity', 'prabhupada', 'festival', 'temple', 'other'];
    const category = allowedCategories.includes(req.body.category) ? req.body.category : 'other';
    const fileUrl = `/uploads/${req.file.filename}`;

    const [result] = await pool.query(
      'INSERT INTO media_assets (title, category, file_url, file_name, is_protected, uploaded_by) VALUES (?, ?, ?, ?, FALSE, ?)',
      [title, category, fileUrl, req.file.filename, req.admin.id]
    );

    const [rows] = await pool.query('SELECT * FROM media_assets WHERE id = ?', [result.insertId]);
    res.status(201).json({
      asset: { ...rows[0], is_protected: Boolean(rows[0].is_protected) },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteMediaAsset(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM media_assets WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) {
      return res.status(404).json({ error: 'Image asset not found.' });
    }
    const asset = rows[0];
    if (asset.is_protected) {
      return res.status(403).json({
        error: 'Protected temple Deity and Śrīla Prabhupāda assets cannot be deleted.',
      });
    }

    await pool.query('DELETE FROM media_assets WHERE id = ?', [id]);

    if (asset.file_url.startsWith('/uploads/')) {
      const targetPath = path.join(uploadsDir, path.basename(asset.file_name));
      await fs.unlink(targetPath).catch(() => {});
    }

    res.json({ message: 'Image asset deleted.' });
  } catch (err) {
    next(err);
  }
}

// --- Database Backup & Admin Users (Super Admin only) ---
export async function exportDatabaseBackup(_req, res, next) {
  try {
    const [
      [darshan_timings],
      [sunday_programs],
      [festivals],
      [spiritual_classes],
      [announcements],
      [prabhupada_content],
      [contact_details],
      [site_translations],
      [media_assets],
    ] = await Promise.all([
      pool.query('SELECT * FROM darshan_timings'),
      pool.query('SELECT * FROM sunday_programs'),
      pool.query('SELECT * FROM festivals'),
      pool.query('SELECT * FROM spiritual_classes'),
      pool.query('SELECT * FROM announcements'),
      pool.query('SELECT * FROM prabhupada_content'),
      pool.query('SELECT * FROM contact_details'),
      pool.query('SELECT * FROM site_translations'),
      pool.query('SELECT * FROM media_assets'),
    ]);

    const backup = {
      exported_at: new Date().toISOString(),
      timezone: 'Asia/Kolkata',
      temple: 'Hare Krishna Temple Tirunelveli',
      tables: {
        darshan_timings,
        sunday_programs,
        festivals,
        spiritual_classes,
        announcements,
        prabhupada_content,
        contact_details,
        site_translations,
        media_assets,
      },
    };

    const filename = `hkt-tirunelveli-backup-${new Date().toISOString().slice(0, 10)}.json`;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(JSON.stringify(backup, null, 2));
  } catch (err) {
    next(err);
  }
}

export async function getAdminUsers(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, email, role, full_name, is_active, last_login_at, created_at FROM admin_users ORDER BY created_at ASC'
    );
    res.json({
      users: rows.map((u) => ({ ...u, is_active: Boolean(u.is_active) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function createAdminUser(req, res, next) {
  try {
    const data = createAdminSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(data.password, 12);

    const [result] = await pool.query(
      'INSERT INTO admin_users (username, email, password_hash, role, full_name, is_active) VALUES (?, ?, ?, ?, ?, TRUE)',
      [data.username, data.email, passwordHash, data.role, data.full_name]
    );
    const [rows] = await pool.query(
      'SELECT id, username, email, role, full_name, is_active, created_at FROM admin_users WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json({
      user: { ...rows[0], is_active: Boolean(rows[0].is_active) },
    });
  } catch (err) {
    next(err);
  }
}
