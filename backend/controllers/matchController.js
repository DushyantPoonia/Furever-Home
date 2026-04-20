import Pet from '../models/Pet.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/errorHandler.js';

/**
 * Match pets based on user quiz answers
 * POST /api/match-pets
 */
export const matchPets = asyncHandler(async (req, res) => {
  const { lifestyle, housing, kids, time, experience } = req.body;

  // Build scoring criteria
  // All pets are retrieved that are available
  const availablePets = await Pet.find({ adopted: false }).populate('owner', 'name email phone role');

  // We'll score each pet based on how well it matches
  // Higher score = better match
  const scoredPets = availablePets.map(pet => {
    let score = 0;
    const maxPossibleScore = 10; // Approximate max score for percentage calculation
    const tags = [];

    // Lifestyle matching (active/calm)
    if (lifestyle === 'active') {
      if (['energetic', 'playful'].includes(pet.temperament)) score += 2;
      if (['high', 'medium'].includes(pet.activityLevel)) score += 2;
      if (pet.type === 'dog') score += 1;
    } else if (lifestyle === 'calm') {
      if (['calm', 'independent'].includes(pet.temperament)) score += 2;
      if (['low'].includes(pet.activityLevel)) score += 2;
      if (pet.type === 'cat') score += 1;
    }

    // Housing matching
    if (housing === 'apartment') {
      if (pet.type === 'cat' || pet.type === 'small_animal' || pet.type === 'bird') {
        score += 2;
        tags.push('Perfect for Apartments');
      }
      if (pet.activityLevel === 'low') {
        score += 1;
        if (!tags.includes('Perfect for Apartments')) tags.push('Perfect for Apartments');
      }
      if (pet.type === 'dog' && pet.temperament === 'calm') score += 1;
    } else {
      // House with potential yard
      score += 1; // Any pet can be in a house
      if (pet.type === 'dog' && ['high', 'medium'].includes(pet.activityLevel)) score += 1;
    }

    // Kids matching
    if (kids === 'yes') {
      if (['friendly', 'playful'].includes(pet.temperament) || pet.goodWithKids) {
        score += 2;
        tags.push('Great with Kids');
      }
      if (pet.temperament === 'aggressive' || pet.temperament === 'protective') score -= 2;
    }

    // Time availability
    if (time === 'high') { // e.g., > 3 hours
      if (pet.type === 'dog') score += 2;
      if (pet.activityLevel === 'high') score += 1;
    } else if (time === 'low') { // e.g., < 1 hour
      if (pet.type === 'cat' || pet.type === 'bird') score += 2;
      if (pet.activityLevel === 'low') {
        score += 1;
        tags.push('Low Maintenance');
      }
      if (pet.type === 'dog') score -= 2;
    }

    // Experience
    if (experience === 'beginner') {
      if (pet.temperament === 'calm' || pet.temperament === 'friendly') score += 2;
      if (pet.type === 'dog' && pet.activityLevel === 'high') score -= 1;
    } else if (experience === 'experienced') {
      // Experienced can handle any, but maybe boost ones that are harder
      if (pet.temperament === 'protective' || pet.temperament === 'independent') score += 1;
      score += 1;
    }

    const matchPercentage = Math.min(100, Math.max(0, Math.round((score / maxPossibleScore) * 100)));
    
    // Add some random variety to tags if missing
    if (pet.temperament === 'playful' && !tags.includes('Very Playful')) tags.push('Very Playful');
    if (pet.temperament === 'calm' && !tags.includes('Chill Companion')) tags.push('Chill Companion');

    // Make sure we only have max 3 tags to keep UI clean
    const finalTags = tags.slice(0, 3);

    return {
      pet: pet.toObject ? pet.toObject() : pet,
      score,
      matchPercentage,
      tags: finalTags
    };
  });

  // Sort by score descending and take top 5
  scoredPets.sort((a, b) => b.score - a.score);
  const topMatches = scoredPets.slice(0, 5);

  sendSuccess(res, {
    matches: topMatches
  }, 'Successfully matched pets');
});
