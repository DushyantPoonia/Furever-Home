import Pet from '../models/Pet.js';
import AdoptionRequest from '../models/AdoptionRequest.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

/**
 * Get all pets with search and filtering
 * GET /api/pets
 */
export const getAllPets = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, search, type, breed, location, sort = '-createdAt', owner } = req.query;

  // Build filter object
  let filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { breed: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  if (type && type !== 'all') {
    filter.type = type;
  }
  if (breed) {
    filter.breed = { $regex: breed, $options: 'i' };
  }
  if (location) {
    filter.location = { $regex: location, $options: 'i' };
  }

  if (owner) {
    filter.owner = owner;
  } else {
    // Only show available pets (not adopted) for public browsing
    filter.adopted = false;
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: sort,
    populate: {
      path: 'owner',
      select: 'name email phone role'
    }
  };

  const pets = await Pet.find(filter)
    .populate(options.populate)
    .sort(options.sort)
    .limit(options.limit)
    .skip((options.page - 1) * options.limit);

  const total = await Pet.countDocuments(filter);

  sendSuccess(res, {
    pets,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      pages: Math.ceil(total / options.limit)
    }
  });
});

/**
 * Get pet by ID
 * GET /api/pets/:id
 */
export const getPetById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const pet = await Pet.findById(id).populate('owner', 'name email phone role');

  if (!pet) {
    return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  sendSuccess(res, pet, 'Pet retrieved successfully');
});

/**
 * Create new pet
 * POST /api/pets
 */
export const createPet = asyncHandler(async (req, res) => {
  const { name, age, breed, type, description, image, location } = req.body;

  // Validate required field
  if (!name) {
    return sendError(res, 'Pet name is required', HTTP_STATUS.BAD_REQUEST);
  }

  const pet = new Pet({
    name,
    age,
    breed,
    type,
    description,
    image,
    location,
    owner: req.user?.id
  });
  await pet.save();

  sendSuccess(res, pet, 'Pet created successfully', HTTP_STATUS.CREATED);
});

/**
 * Update pet by ID
 * PUT /api/pets/:id
 */
export const updatePet = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  const pet = await Pet.findById(id);

  if (!pet) {
    return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  // Check if user is the owner or admin
  if (pet.owner.toString() !== userId && userRole !== 'admin') {
    return sendError(res, 'Not authorized to update this pet', HTTP_STATUS.FORBIDDEN);
  }

  const updatedPet = await Pet.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  sendSuccess(res, updatedPet, 'Pet updated successfully');
});

/**
 * Delete pet by ID
 * DELETE /api/pets/:id
 */
export const deletePet = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  const pet = await Pet.findById(id);

  if (!pet) {
    return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  // Check if user is the owner or admin
  if (pet.owner.toString() !== userId && userRole !== 'admin') {
    return sendError(res, 'Not authorized to delete this pet', HTTP_STATUS.FORBIDDEN);
  }

  // Delete related adoption requests
  await AdoptionRequest.deleteMany({ pet: id });

  await Pet.findByIdAndDelete(id);

  sendSuccess(res, null, 'Pet deleted successfully');
});
