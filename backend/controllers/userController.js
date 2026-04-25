import User from '../models/User.js';
import Pet from '../models/Pet.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');

  if (!user) {
    return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);
  }

  sendSuccess(res, user, 'User profile retrieved successfully');
});

export const updateCurrentUser = asyncHandler(async (req, res) => {
  const { name, phone, location, avatar } = req.body;
  const updates = {};

  if (typeof name === 'string') {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return sendError(res, 'Name cannot be empty', HTTP_STATUS.BAD_REQUEST);
    }
    updates.name = trimmedName;
  }

  if (typeof phone === 'string') {
    updates.phone = phone.trim();
  }

  if (typeof location === 'string') {
    updates.location = location.trim();
  }

  if (typeof avatar === 'string') {
    updates.avatar = avatar.trim();
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    updates,
    {
      new: true,
      runValidators: true,
    }
  ).select('-password');

  if (!updatedUser) {
    return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);
  }

  sendSuccess(res, updatedUser, 'User profile updated successfully');
});

// Add pet to user's favorites
export const addToFavorites = asyncHandler(async (req, res) => {
  const { petId } = req.body;
  const userId = req.user.id;

  const pet = await Pet.findById(petId);
  if (!pet) {
    return sendError(res, 'Pet not found', HTTP_STATUS.NOT_FOUND);
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $addToSet: { favorites: petId } },
    { new: true }
  ).populate('favorites');

  sendSuccess(res, updatedUser.favorites, 'Pet added to favorites');
});

// Remove pet from user's favorites
export const removeFromFavorites = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  const userId = req.user.id;

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $pull: { favorites: petId } },
    { new: true }
  ).populate('favorites');

  sendSuccess(res, updatedUser.favorites, 'Pet removed from favorites');
});

// Get user's favorites
export const getFavorites = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId).populate({
    path: 'favorites',
    select: 'name breed image location age distance'
  });

  if (!user) {
    return sendError(res, 'User not found', HTTP_STATUS.NOT_FOUND);
  }

  sendSuccess(res, user.favorites, 'Favorites retrieved successfully');
});
