import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount
} from '../controllers/notificationController.js';

const router = express.Router();

// Apply auth middleware to all notification routes
router.use(verifyToken);

// GET /api/notifications - Get user notifications
router.get('/', getNotifications);

// GET /api/notifications/unread - Get unread count
router.get('/unread', getUnreadCount);

// PUT /api/notifications/:id/read - Mark as read
router.put('/:id/read', markAsRead);

// PUT /api/notifications/mark-all-read - Mark all as read
router.put('/mark-all-read', markAllAsRead);

export default router;