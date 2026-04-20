import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { requireAdmin, authorizeRoles } from '../middleware/roleMiddleware.js';
import {
  getAllPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
} from '../controllers/petController.js';

const router = express.Router();

// GET /api/pets - Get all pets (public)
router.get('/', getAllPets);

// GET /api/pets/:id - Get pet by ID (public)
router.get('/:id', getPetById);

// POST /api/pets - Create new pet (admin/shelter)
router.post('/', verifyToken, authorizeRoles('shelter', 'admin'), createPet);

// PUT /api/pets/:id - Update pet (admin/shelter)
router.put('/:id', verifyToken, authorizeRoles('shelter', 'admin'), updatePet);

// DELETE /api/pets/:id - Delete pet (admin/shelter)
router.delete('/:id', verifyToken, authorizeRoles('shelter', 'admin'), deletePet);

export default router;
