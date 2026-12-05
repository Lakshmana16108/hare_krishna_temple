-- =============================================================================
-- HARE KRISHNA TEMPLE TIRUNELVELI - MYSQL DATABASE SCHEMA
-- Timezone: Asia/Kolkata (+05:30)
-- Charset: utf8mb4 (Full support for Tamil script & Sanskrit diacritics)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS hare_krishna_temple_tirunelveli
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hare_krishna_temple_tirunelveli;

-- 1. Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'editor') NOT NULL DEFAULT 'super_admin',
  full_name VARCHAR(150) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Daily Darshan Timings
CREATE TABLE IF NOT EXISTS darshan_timings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_key ENUM('morning', 'evening') NOT NULL UNIQUE,
  title_en VARCHAR(150) NOT NULL,
  title_ta VARCHAR(150) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  note_en TEXT NULL,
  note_ta TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Sunday Love Feast Program Schedule
CREATE TABLE IF NOT EXISTS sunday_programs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  section ENUM('morning', 'evening') NOT NULL,
  program_time TIME NOT NULL,
  title_en VARCHAR(200) NOT NULL,
  title_ta VARCHAR(200) NOT NULL,
  description_en TEXT NULL,
  description_ta TEXT NULL,
  is_prasadam BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sunday_section_order (section, sort_order, program_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Festivals (Managed by Admin - no invented dates)
CREATE TABLE IF NOT EXISTS festivals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(200) NOT NULL UNIQUE,
  name_en VARCHAR(255) NOT NULL,
  name_ta VARCHAR(255) NOT NULL,
  festival_date DATE NOT NULL,
  end_date DATE NULL,
  image_url VARCHAR(500) NULL,
  description_en TEXT NOT NULL,
  description_ta TEXT NOT NULL,
  special_program_en TEXT NULL,
  special_program_ta TEXT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_festival_date_pub (is_published, festival_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Spiritual Classes
CREATE TABLE IF NOT EXISTS spiritual_classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title_en VARCHAR(255) NOT NULL,
  title_ta VARCHAR(255) NOT NULL,
  category ENUM('srimad_bhagavatam', 'bhagavad_gita', 'spiritual_discussion', 'devotional_learning') NOT NULL,
  description_en TEXT NOT NULL,
  description_ta TEXT NOT NULL,
  schedule_day_en VARCHAR(100) NULL,
  schedule_day_ta VARCHAR(100) NULL,
  schedule_time VARCHAR(100) NULL,
  teacher_name_en VARCHAR(150) NULL,
  teacher_name_ta VARCHAR(150) NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Temple Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title_en VARCHAR(255) NOT NULL,
  title_ta VARCHAR(255) NOT NULL,
  body_en TEXT NOT NULL,
  body_ta TEXT NOT NULL,
  priority ENUM('normal', 'important') NOT NULL DEFAULT 'normal',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_announcements_pub (is_published, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Srila Prabhupada Page Content
CREATE TABLE IF NOT EXISTS prabhupada_content (
  id INT PRIMARY KEY DEFAULT 1,
  subtitle_en VARCHAR(255) NOT NULL,
  subtitle_ta VARCHAR(255) NOT NULL,
  heading_en VARCHAR(255) NOT NULL,
  heading_ta VARCHAR(255) NOT NULL,
  biography_en LONGTEXT NOT NULL,
  biography_ta LONGTEXT NOT NULL,
  portrait_url VARCHAR(500) NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Temple Contact Details
CREATE TABLE IF NOT EXISTS contact_details (
  id INT PRIMARY KEY DEFAULT 1,
  temple_name_en VARCHAR(255) NOT NULL,
  temple_name_ta VARCHAR(255) NOT NULL,
  address_line1_en VARCHAR(255) NOT NULL,
  address_line1_ta VARCHAR(255) NOT NULL,
  city_en VARCHAR(120) NOT NULL,
  city_ta VARCHAR(120) NOT NULL,
  state_en VARCHAR(120) NOT NULL,
  state_ta VARCHAR(120) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country_en VARCHAR(100) NOT NULL,
  country_ta VARCHAR(100) NOT NULL,
  phone_primary VARCHAR(30) NOT NULL,
  phone_secondary VARCHAR(30) NULL,
  whatsapp_number VARCHAR(30) NULL,
  email VARCHAR(255) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Website Editable Language Strings
CREATE TABLE IF NOT EXISTS site_translations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  content_key VARCHAR(150) NOT NULL UNIQUE,
  section VARCHAR(80) NOT NULL,
  value_en TEXT NOT NULL,
  value_ta TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Media Assets Registry
CREATE TABLE IF NOT EXISTS media_assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category ENUM('deity', 'prabhupada', 'festival', 'temple', 'other') NOT NULL DEFAULT 'other',
  file_url VARCHAR(500) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  is_protected BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_media_admin FOREIGN KEY (uploaded_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
