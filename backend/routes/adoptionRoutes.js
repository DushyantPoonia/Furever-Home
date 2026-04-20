import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { requireAdmin, authorizeRoles } from '../middleware/roleMiddleware.js';
import {
  createRequest,
  getAllRequests,
  getUserRequests,
  getShelterRequests,
  updateRequestStatus
} from '../controllers/adoptionController.js';

const router = express.Router();

// Apply auth middleware to all adoption routes (protection)
router.use(verifyToken);

// POST /api/requests/:petId -> Create adoption request
router.post('/:petId', createRequest);

// GET /api/requests/user -> Get user's adoption requests
router.get('/user', getUserRequests);

// GET /api/requests/shelter -> Get requests sent to shelter
router.get('/shelter', authorizeRoles('shelter'), getShelterRequests);

// GET /api/requests -> Admin can list all requests
router.get('/', requireAdmin, getAllRequests);

// PUT /api/requests/:id -> Update status (approve/reject)
router.put('/:id', authorizeRoles('shelter'), updateRequestStatus);

export default router;
