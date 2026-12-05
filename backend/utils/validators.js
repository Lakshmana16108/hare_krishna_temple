import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;

export const loginSchema = z.object({
  username: z.string().trim().min(2).max(100),
  password: z.string().min(1).max(200),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long.')
    .max(128),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255),
});

export const createAdminSchema = z.object({
  username: z.string().trim().min(3).max(100).regex(/^[a-zA-Z0-9_.-]+$/),
  email: z.string().trim().email().max(255),
  full_name: z.string().trim().min(2).max(150),
  password: z.string().min(8).max(128),
  role: z.enum(['super_admin', 'editor']).default('editor'),
});

export const darshanUpdateSchema = z.object({
  title_en: z.string().trim().min(2).max(150),
  title_ta: z.string().trim().min(2).max(150),
  start_time: z.string().regex(timeRegex, 'Start time must be HH:MM or HH:MM:SS'),
  end_time: z.string().regex(timeRegex, 'End time must be HH:MM or HH:MM:SS'),
  note_en: z.string().trim().max(1000).nullable().optional(),
  note_ta: z.string().trim().max(1000).nullable().optional(),
  is_active: z.boolean().optional(),
});

export const sundayProgramSchema = z.object({
  section: z.enum(['morning', 'evening']),
  program_time: z.string().regex(timeRegex, 'Program time must be HH:MM or HH:MM:SS'),
  title_en: z.string().trim().min(2).max(200),
  title_ta: z.string().trim().min(2).max(200),
  description_en: z.string().trim().max(1000).nullable().optional(),
  description_ta: z.string().trim().max(1000).nullable().optional(),
  is_prasadam: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

export const sundayReorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.number().int().positive(),
      sort_order: z.number().int().min(0).max(999),
    })
  ).min(1),
});

export const festivalSchema = z.object({
  name_en: z.string().trim().min(2).max(255),
  name_ta: z.string().trim().min(2).max(255),
  festival_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Festival date must be YYYY-MM-DD'),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().or(z.literal('')),
  image_url: z.string().trim().max(500).nullable().optional().or(z.literal('')),
  description_en: z.string().trim().min(5).max(5000),
  description_ta: z.string().trim().min(5).max(5000),
  special_program_en: z.string().trim().max(5000).nullable().optional(),
  special_program_ta: z.string().trim().max(5000).nullable().optional(),
  is_published: z.boolean().default(false),
});

export const spiritualClassSchema = z.object({
  title_en: z.string().trim().min(2).max(255),
  title_ta: z.string().trim().min(2).max(255),
  category: z.enum([
    'srimad_bhagavatam',
    'bhagavad_gita',
    'spiritual_discussion',
    'devotional_learning',
  ]),
  description_en: z.string().trim().min(5).max(4000),
  description_ta: z.string().trim().min(5).max(4000),
  schedule_day_en: z.string().trim().max(100).nullable().optional(),
  schedule_day_ta: z.string().trim().max(100).nullable().optional(),
  schedule_time: z.string().trim().max(100).nullable().optional(),
  teacher_name_en: z.string().trim().max(150).nullable().optional(),
  teacher_name_ta: z.string().trim().max(150).nullable().optional(),
  is_published: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(0),
});

export const announcementSchema = z.object({
  title_en: z.string().trim().min(2).max(255),
  title_ta: z.string().trim().min(2).max(255),
  body_en: z.string().trim().min(3).max(4000),
  body_ta: z.string().trim().min(3).max(4000),
  priority: z.enum(['normal', 'important']).default('normal'),
  is_published: z.boolean().default(true),
  expires_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().or(z.literal('')),
});

export const prabhupadaUpdateSchema = z.object({
  subtitle_en: z.string().trim().min(2).max(255).optional(),
  subtitle_ta: z.string().trim().min(2).max(255).optional(),
  heading_en: z.string().trim().min(2).max(255).optional(),
  heading_ta: z.string().trim().min(2).max(255).optional(),
  biography_en: z.string().trim().min(20).optional(),
  biography_ta: z.string().trim().min(20).optional(),
  portrait_url: z.string().trim().max(500).nullable().optional(),
  is_published: z.boolean().optional(),
});

export const contactUpdateSchema = z.object({
  temple_name_en: z.string().trim().min(2).max(255),
  temple_name_ta: z.string().trim().min(2).max(255),
  address_line1_en: z.string().trim().min(2).max(255),
  address_line1_ta: z.string().trim().min(2).max(255),
  city_en: z.string().trim().min(2).max(120),
  city_ta: z.string().trim().min(2).max(120),
  state_en: z.string().trim().min(2).max(120),
  state_ta: z.string().trim().min(2).max(120),
  postal_code: z.string().trim().min(3).max(20),
  country_en: z.string().trim().min(2).max(100),
  country_ta: z.string().trim().min(2).max(100),
  phone_primary: z.string().trim().min(6).max(30),
  phone_secondary: z.string().trim().max(30).nullable().optional(),
  whatsapp_number: z.string().trim().max(30).nullable().optional(),
  email: z.string().trim().email().max(255).nullable().optional().or(z.literal('')),
});

export const translationsBatchSchema = z.object({
  items: z.array(
    z.object({
      content_key: z.string().trim().min(2).max(150),
      section: z.string().trim().min(2).max(80),
      value_en: z.string().trim().min(1).max(3000),
      value_ta: z.string().trim().min(1).max(3000),
    })
  ).min(1),
});
