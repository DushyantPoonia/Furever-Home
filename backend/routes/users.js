import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import {
  addToFavorites,
  removeFromFavorites,
  getFavorites,
  getCurrentUser,
  updateCurrentUser,
} from '../controllers/userController.js';

const router = express.Router();

router.use(verifyToken);

router.get('/me', getCurrentUser);
router.put('/me', updateCurrentUser);

// POST /api/users/favorites
router.post('/favorites', addToFavorites);

// DELETE /api/users/favorites/:petId
router.delete('/favorites/:petId', removeFromFavorites);

// GET /api/users/favorites
router.get('/favorites', getFavorites);

export default router;
