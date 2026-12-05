import pool from '../config/db.js';
import { formatTimeDisplay, getTodayKolkataDate } from '../utils/time.js';

function formatDarshanRow(row) {
  return {
    ...row,
    start_time_formatted: formatTimeDisplay(row.start_time),
    end_time_formatted: formatTimeDisplay(row.end_time),
  };
}

function formatSundayRow(row) {
  return {
    ...row,
    is_prasadam: Boolean(row.is_prasadam),
    is_active: Boolean(row.is_active),
    program_time_formatted: formatTimeDisplay(row.program_time),
  };
}

function mapTranslations(rows) {
  const translations = { en: {}, ta: {} };
  for (const row of rows) {
    translations.en[row.content_key] = row.value_en;
    translations.ta[row.content_key] = row.value_ta;
  }
  return translations;
}

export async function getHomeData(_req, res, next) {
  try {
    const today = getTodayKolkataDate();

    const [
      [darshanRows],
      [festivalRows],
      [announcementRows],
      [prabhupadaRows],
      [contactRows],
      [translationRows],
    ] = await Promise.all([
      pool.query(
        "SELECT id, session_key, title_en, title_ta, start_time, end_time, note_en, note_ta, is_active FROM darshan_timings WHERE is_active = TRUE ORDER BY FIELD(session_key, 'morning', 'evening')"
      ),
      pool.query(
        'SELECT id, slug, name_en, name_ta, festival_date, end_date, image_url, description_en, description_ta, special_program_en, special_program_ta FROM festivals WHERE is_published = TRUE AND COALESCE(end_date, festival_date) >= ? ORDER BY festival_date ASC LIMIT 6',
        [today]
      ),
      pool.query(
        'SELECT id, title_en, title_ta, body_en, body_ta, priority, expires_at, created_at FROM announcements WHERE is_published = TRUE AND (expires_at IS NULL OR expires_at >= ?) ORDER BY FIELD(priority, "important", "normal"), created_at DESC LIMIT 5',
        [today]
      ),
      pool.query(
        'SELECT subtitle_en, subtitle_ta, heading_en, heading_ta, portrait_url, is_published FROM prabhupada_content WHERE id = 1 LIMIT 1'
      ),
      pool.query('SELECT * FROM contact_details WHERE id = 1 LIMIT 1'),
      pool.query('SELECT content_key, value_en, value_ta FROM site_translations'),
    ]);

    res.json({
      darshan: darshanRows.map(formatDarshanRow),
      festivals: festivalRows,
      announcements: announcementRows,
      prabhupada: prabhupadaRows[0] || null,
      contact: contactRows[0] || null,
      translations: mapTranslations(translationRows),
    });
  } catch (err) {
    next(err);
  }
}

export async function getDarshan(_req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT id, session_key, title_en, title_ta, start_time, end_time, note_en, note_ta, is_active, updated_at FROM darshan_timings WHERE is_active = TRUE ORDER BY FIELD(session_key, 'morning', 'evening')"
    );
    res.json({ timings: rows.map(formatDarshanRow) });
  } catch (err) {
    next(err);
  }
}

export async function getSundayProgram(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, section, program_time, title_en, title_ta, description_en, description_ta, is_prasadam, sort_order, is_active FROM sunday_programs WHERE is_active = TRUE ORDER BY sort_order ASC, program_time ASC'
    );
    const formatted = rows.map(formatSundayRow);
    res.json({
      morning: formatted.filter((item) => item.section === 'morning'),
      evening: formatted.filter((item) => item.section === 'evening'),
    });
  } catch (err) {
    next(err);
  }
}

export async function getFestivals(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, slug, name_en, name_ta, festival_date, end_date, image_url, description_en, description_ta, special_program_en, special_program_ta, created_at FROM festivals WHERE is_published = TRUE ORDER BY festival_date ASC'
    );
    res.json({ festivals: rows });
  } catch (err) {
    next(err);
  }
}

export async function getFestivalBySlug(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, slug, name_en, name_ta, festival_date, end_date, image_url, description_en, description_ta, special_program_en, special_program_ta FROM festivals WHERE slug = ? AND is_published = TRUE LIMIT 1',
      [req.params.slug]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'Festival not found.' });
    }
    res.json({ festival: rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function getClasses(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, title_en, title_ta, category, description_en, description_ta, schedule_day_en, schedule_day_ta, schedule_time, teacher_name_en, teacher_name_ta, sort_order FROM spiritual_classes WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    );
    res.json({ classes: rows });
  } catch (err) {
    next(err);
  }
}

export async function getAnnouncements(_req, res, next) {
  try {
    const today = getTodayKolkataDate();
    const [rows] = await pool.query(
      'SELECT id, title_en, title_ta, body_en, body_ta, priority, expires_at, created_at FROM announcements WHERE is_published = TRUE AND (expires_at IS NULL OR expires_at >= ?) ORDER BY FIELD(priority, "important", "normal"), created_at DESC',
      [today]
    );
    res.json({ announcements: rows });
  } catch (err) {
    next(err);
  }
}

export async function getPrabhupada(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT subtitle_en, subtitle_ta, heading_en, heading_ta, biography_en, biography_ta, portrait_url, is_published, updated_at FROM prabhupada_content WHERE id = 1 AND is_published = TRUE LIMIT 1'
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'Śrīla Prabhupāda content is not currently published.' });
    }
    res.json({ content: rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function getContact(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM contact_details WHERE id = 1 LIMIT 1');
    res.json({ contact: rows[0] || null });
  } catch (err) {
    next(err);
  }
}

export async function getTranslations(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT content_key, value_en, value_ta FROM site_translations');
    res.json({ translations: mapTranslations(rows) });
  } catch (err) {
    next(err);
  }
}
