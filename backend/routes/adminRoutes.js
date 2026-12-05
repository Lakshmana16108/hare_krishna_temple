import { Router } from 'express';
import {
  createAdminUser,
  createAnnouncement,
  createClass,
  createFestival,
  createSundayProgram,
  deleteAnnouncement,
  deleteClass,
  deleteFestival,
  deleteMediaAsset,
  deleteSundayProgram,
  exportDatabaseBackup,
  getAdminAnnouncements,
  getAdminClasses,
  getAdminContact,
  getAdminDarshan,
  getAdminFestivals,
  getAdminMedia,
  getAdminPrabhupada,
  getAdminSundayPrograms,
  getAdminTranslations,
  getAdminUsers,
  getOverview,
  reorderSundayPrograms,
  toggleFestivalPublish,
  updateAdminContact,
  updateAdminDarshan,
  updateAdminPrabhupada,
  updateAdminTranslations,
  updateAnnouncement,
  updateClass,
  updateFestival,
  updateSundayProgram,
  uploadMediaAsset,
} from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth);

router.get('/overview', getOverview);

// Daily Darshan
router.get('/darshan', getAdminDarshan);
router.put('/darshan/:sessionKey', updateAdminDarshan);

// Sunday Love Feast
router.get('/sunday-programs', getAdminSundayPrograms);
router.post('/sunday-programs', createSundayProgram);
router.put('/sunday-programs/reorder', reorderSundayPrograms);
router.put('/sunday-programs/:id', updateSundayProgram);
router.delete('/sunday-programs/:id', deleteSundayProgram);

// Festivals
router.get('/festivals', getAdminFestivals);
router.post('/festivals', createFestival);
router.put('/festivals/:id', updateFestival);
router.patch('/festivals/:id/publish', toggleFestivalPublish);
router.delete('/festivals/:id', deleteFestival);

// Spiritual Classes
router.get('/classes', getAdminClasses);
router.post('/classes', createClass);
router.put('/classes/:id', updateClass);
router.delete('/classes/:id', deleteClass);

// Announcements
router.get('/announcements', getAdminAnnouncements);
router.post('/announcements', createAnnouncement);
router.put('/announcements/:id', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// Srila Prabhupada Content
router.get('/prabhupada', getAdminPrabhupada);
router.put('/prabhupada', updateAdminPrabhupada);

// Contact Details
router.get('/contact', getAdminContact);
router.put('/contact', updateAdminContact);

// Editable Language Strings
router.get('/translations', getAdminTranslations);
router.put('/translations', updateAdminTranslations);

// Image / Media Management
router.get('/media', getAdminMedia);
router.post('/media/upload', uploadImage.single('image'), uploadMediaAsset);
router.delete('/media/:id', deleteMediaAsset);

// Backup & Admin Accounts (Super Admin only)
router.get('/backup', requireRole('super_admin'), exportDatabaseBackup);
router.get('/users', requireRole('super_admin'), getAdminUsers);
router.post('/users', requireRole('super_admin'), createAdminUser);

export default router;
