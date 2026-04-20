import express from 'express';
import { matchPets } from '../controllers/matchController.js';

const router = express.Router();

// POST /api/match-pets
router.post('/', matchPets);

export default router;
