import AdoptionRequest from '../models/AdoptionRequest.js';
import Pet from '../models/Pet.js';
import User from '../models/User.js';
import { HTTP_STATUS } from '../utils/constants.js';

// 1. Create Request
export const createRequest = async (req, res) => {
  try {
    const { petId, message } = req.body;
    const userId = req.user.id; // from auth middleware

    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'Pet not found' });
    }

    // Prevent duplicate requests
    const existingRequest = await AdoptionRequest.findOne({ user: userId, pet: petId });
    if (existingRequest) {
      return res.status(HTTP_STATUS.CONFLICT).json({ message: 'You have already sent an adoption request for this pet' });
    }

    // Create the request
    const adoptionRequest = new AdoptionRequest({
      user: userId,
      pet: petId,
      shelter: pet.owner, // assuming pet.owner is the shelter saving the pet
      message,
      status: 'pending'
    });

    await adoptionRequest.save();

    // Add to user's adoptionRequests array
    await User.findByIdAndUpdate(userId, {
      $push: { adoptionRequests: adoptionRequest._id }
    });

    res.status(HTTP_STATUS.CREATED).json({
      message: 'Adoption request sent successfully',
      adoptionRequest
    });
  } catch (error) {
    console.error('Error creating adoption request:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};

// 2. Get User Requests (Adopter)
export const getUserRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await AdoptionRequest.find({ user: userId })
      .populate('pet', 'name breed image location age')
      .populate('shelter', 'name email')
      .sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json({ requests });
  } catch (error) {
    console.error('Error fetching user requests:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};

// 3. Get Shelter Requests (Shelter owner)
export const getShelterRequests = async (req, res) => {
  try {
    const shelterId = req.user.id;

    const requests = await AdoptionRequest.find({ shelter: shelterId })
      .populate('pet', 'name breed image location')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json({ requests });
  } catch (error) {
    console.error('Error fetching shelter requests:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};

// 4. Update Request Status (Approve/Reject)
export const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const shelterId = req.user.id;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ message: 'Invalid status' });
    }

    const adoptionRequest = await AdoptionRequest.findById(id);

    if (!adoptionRequest) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({ message: 'Adoption request not found' });
    }

    // Verify the logged-in user is the shelter who owns the pet
    if (adoptionRequest.shelter.toString() !== shelterId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({ message: 'Not authorized to update this request' });
    }

    adoptionRequest.status = status;
    await adoptionRequest.save();

    res.status(HTTP_STATUS.OK).json({
      message: `Request successfully ${status}`,
      adoptionRequest
    });
  } catch (error) {
    console.error('Error updating request status:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: 'Server error' });
  }
};
