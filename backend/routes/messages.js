import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import {
  sendMessage,
  getMessages,
  getUnreadCount
} from '../controllers/messageController.js';

const router = express.Router();

// Apply auth middleware to all message routes
router.use(verifyToken);

// POST /api/messages - Send a message
router.post('/', sendMessage);

// GET /api/messages/unread - Get unread message count
router.get('/unread', getUnreadCount);

// GET /api/messages/:adoptionRequestId - Get messages for an adoption request
router.get('/:adoptionRequestId', getMessages);

export default router;