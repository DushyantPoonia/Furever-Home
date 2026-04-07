import express from 'express';
import {
  getAllPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
} from '../controllers/petController.js';

const router = express.Router();

// GET /api/pets - Get all pets
router.get('/', getAllPets);

// POST /api/pets - Create new pet
router.post('/', createPet);

// GET /api/pets/:id - Get pet by ID
router.get('/:id', getPetById);

// PUT /api/pets/:id - Update pet
router.put('/:id', updatePet);

// DELETE /api/pets/:id - Delete pet
router.delete('/:id', deletePet);

export default router;
