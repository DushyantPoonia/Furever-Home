import User from '../models/User.js';
import Pet from '../models/Pet.js';
import { HTTP_STATUS } from '../utils/constants.js';

// Add pet to user's favorites
export const addToFavorites = async (req, res) => {
  try {
    const { petId } = req.body;
    const userId = req.user.id;

    // Verify pet exists
    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'Pet not found' });
    }

    // Update user using $addToSet to strictly prevent duplicate entries
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { favorites: petId } },
      { new: true }
    ).populate('favorites');

    res.status(HTTP_STATUS.OK).json({ 
      message: 'Pet added to favorites',
      favorites: updatedUser.favorites 
    });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};

// Remove pet from user's favorites
export const removeFromFavorites = async (req, res) => {
  try {
    const { petId } = req.params;
    const userId = req.user.id;

    // Use $pull to remove the item securely
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $pull: { favorites: petId } },
      { new: true }
    ).populate('favorites');

    res.status(HTTP_STATUS.OK).json({ 
      message: 'Pet removed from favorites',
      favorites: updatedUser.favorites 
    });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};

// Get user's favorites
export const getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).populate({
      path: 'favorites',
      select: 'name breed image location age distance'
    });
    
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'User not found' });
    }

    res.status(HTTP_STATUS.OK).json({ favorites: user.favorites });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};
