import express from 'express';
import {
  addStoryComment,
  createStory,
  deleteStoryComment,
  deleteStory,
  getStories,
  toggleStoryLike,
} from '../controllers/storyController.js';
import { optionalVerifyToken, verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', optionalVerifyToken, getStories);
router.post('/', verifyToken, createStory);
router.post('/:id/comments', verifyToken, addStoryComment);
router.delete('/:id/comments/:commentId', verifyToken, deleteStoryComment);
router.post('/:id/like', verifyToken, toggleStoryLike);
router.delete('/:id', verifyToken, deleteStory);

export default router;
