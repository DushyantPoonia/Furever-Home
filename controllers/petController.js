import Pet from '../models/Pet.js';
import { sendSuccess, sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

/**
 * Get all pets
 * GET /api/pets
 */
export const getAllPets = async (req, res, next) => {
  try {
    const pets = await Pet.find();

    sendSuccess(res, { pets, count: pets.length }, 'Pets retrieved successfully');
  } catch (error) {
    console.error('Get all pets error:', error);
    next(error);
  }
};

/**
 * Get pet by ID
 * GET /api/pets/:id
 */
export const getPetById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pet = await Pet.findById(id);

    if (!pet) {
      return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    sendSuccess(res, pet, 'Pet retrieved successfully');
  } catch (error) {
    console.error('Get pet by ID error:', error);
    next(error);
  }
};

/**
 * Create new pet
 * POST /api/pets
 */
export const createPet = async (req, res, next) => {
  try {
    const { name, age, breed, type, description, image, location } = req.body;

    // Validate required field
    if (!name) {
      return sendError(res, 'Pet name is required', HTTP_STATUS.BAD_REQUEST);
    }

    const pet = new Pet({ name, age, breed, type, description, image, location });
    await pet.save();

    sendSuccess(res, pet, 'Pet created successfully', HTTP_STATUS.CREATED);
  } catch (error) {
    console.error('Create pet error:', error);
    next(error);
  }
};

/**
 * Update pet by ID
 * PUT /api/pets/:id
 */
export const updatePet = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const pet = await Pet.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!pet) {
      return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    sendSuccess(res, pet, 'Pet updated successfully');
  } catch (error) {
    console.error('Update pet error:', error);
    next(error);
  }
};

/**
 * Delete pet by ID
 * DELETE /api/pets/:id
 */
export const deletePet = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pet = await Pet.findByIdAndDelete(id);

    if (!pet) {
      return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    sendSuccess(res, pet, 'Pet deleted successfully');
  } catch (error) {
    console.error('Delete pet error:', error);
    next(error);
  }
};
