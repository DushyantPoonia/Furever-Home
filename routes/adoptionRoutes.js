import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import {
  createRequest,
  getUserRequests,
  getShelterRequests,
  updateRequestStatus
} from '../controllers/adoptionController.js';

const router = express.Router();

// Apply auth middleware to all adoption routes (protection)
router.use(verifyToken);

// POST /api/adoptions -> Create adoption request
router.post('/', createRequest);

// GET /api/adoptions/user -> Get user's adoption requests
router.get('/user', getUserRequests);

// GET /api/adoptions/shelter -> Get requests sent to the shelter
router.get('/shelter', getShelterRequests);

// PUT /api/adoptions/:id -> Update status (approve/reject)
router.put('/:id', updateRequestStatus);

export default router;
