import { Router } from 'express';
import {
  getAnnouncements,
  getClasses,
  getContact,
  getDarshan,
  getFestivalBySlug,
  getFestivals,
  getHomeData,
  getPrabhupada,
  getSundayProgram,
  getTranslations,
} from '../controllers/publicController.js';

const router = Router();

router.get('/home', getHomeData);
router.get('/darshan', getDarshan);
router.get('/sunday-program', getSundayProgram);
router.get('/festivals', getFestivals);
router.get('/festivals/:slug', getFestivalBySlug);
router.get('/classes', getClasses);
router.get('/announcements', getAnnouncements);
router.get('/prabhupada', getPrabhupada);
router.get('/contact', getContact);
router.get('/translations', getTranslations);

export default router;
