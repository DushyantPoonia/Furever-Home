import AdoptionRequest from '../models/AdoptionRequest.js';
import Pet from '../models/Pet.js';
import User from '../models/User.js';
import { createNotification } from './notificationController.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';
import mongoose from 'mongoose';

// 1. Create Request
export const createRequest = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const petId = req.params.petId;
  const userId = req.user.id;

  if (!mongoose.Types.ObjectId.isValid(petId)) {
    return sendError(res, 'This is a demonstration pet and cannot be adopted. Please adopt a real pet added from the shelter dashboard.', HTTP_STATUS.BAD_REQUEST);
  }

  const pet = await Pet.findById(petId);
  if (!pet) {
    return sendError(res, ERROR_MESSAGES.PET_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (pet.adopted) {
    return sendError(res, 'This pet has already been adopted', HTTP_STATUS.BAD_REQUEST);
  }

  const existingRequest = await AdoptionRequest.findOne({ user: userId, pet: petId });
  if (existingRequest) {
    return sendError(res, 'You have already submitted an adoption request for this pet', HTTP_STATUS.CONFLICT);
  }

  if (!pet.owner) {
    return sendError(res, 'This pet does not have an assigned shelter', HTTP_STATUS.BAD_REQUEST);
  }

  const user = await User.findById(userId);
  const adoptionRequest = await AdoptionRequest.create({
    user: userId,
    pet: petId,
    shelter: pet.owner,
    message,
    status: 'pending'
  });

  await User.findByIdAndUpdate(userId, {
    $push: { adoptionRequests: adoptionRequest._id }
  });

  await createNotification(
    pet.owner,
    'New Adoption Request',
    `${user?.name || 'A user'} has submitted an adoption request for ${pet.name}`,
    'adoption_request',
    adoptionRequest._id,
    'AdoptionRequest'
  );

  sendSuccess(res, adoptionRequest, 'Adoption request sent successfully', HTTP_STATUS.CREATED);
});

// Get all adoption requests (admin)
export const getAllRequests = asyncHandler(async (req, res) => {
  const requests = await AdoptionRequest.find()
    .populate('pet', 'name breed image location age')
    .populate('user', 'name email')
    .populate('shelter', 'name email')
    .sort({ createdAt: -1 });

  sendSuccess(res, requests, 'Adoption requests retrieved successfully');
});

// 2. Get User Requests (Adopter)
export const getUserRequests = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const requests = await AdoptionRequest.find({ user: userId })
    .populate('pet', 'name breed image location age')
    .populate('shelter', 'name email')
    .sort({ createdAt: -1 });

  sendSuccess(res, requests, 'User adoption requests retrieved successfully');
});

// 3. Get Shelter Requests
export const getShelterRequests = asyncHandler(async (req, res) => {
  const shelterId = req.user.id;

  const requests = await AdoptionRequest.find({ shelter: shelterId })
    .populate('pet', 'name breed image location')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  sendSuccess(res, requests, 'Shelter adoption requests retrieved successfully');
});

// 4. Update Request Status (Approve/Reject)
export const updateRequestStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const shelterId = req.user.id;

  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return sendError(res, 'Invalid status', HTTP_STATUS.BAD_REQUEST);
  }

  const adoptionRequest = await AdoptionRequest.findById(id)
    .populate('pet', 'name')
    .populate('user', 'name');

  if (!adoptionRequest) {
    return sendError(res, 'Adoption request not found', HTTP_STATUS.NOT_FOUND);
  }

  if (!adoptionRequest.shelter || adoptionRequest.shelter.toString() !== shelterId) {
    return sendError(res, 'Not authorized to update this request', HTTP_STATUS.FORBIDDEN);
  }

  adoptionRequest.status = status;
  await adoptionRequest.save();

  // If approved, update the pet to be adopted and reject other pending requests
  if (status === 'approved') {
    if (adoptionRequest.pet) {
      await Pet.findByIdAndUpdate(adoptionRequest.pet._id, { adopted: true });
      
      // Reject all other pending requests for this pet
      await AdoptionRequest.updateMany(
        { pet: adoptionRequest.pet._id, _id: { $ne: adoptionRequest._id }, status: 'pending' },
        { status: 'rejected' }
      );
    }
  } else if (status === 'rejected') {
    if (adoptionRequest.pet) {
      const previouslyApproved = await AdoptionRequest.findOne({ pet: adoptionRequest.pet._id, status: 'approved' });
      if (!previouslyApproved) {
        await Pet.findByIdAndUpdate(adoptionRequest.pet._id, { adopted: false });
      }
    }
  }

  const statusMessage = status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'updated';
  await createNotification(
    adoptionRequest.user._id,
    `Adoption Request ${statusMessage.charAt(0).toUpperCase() + statusMessage.slice(1)}`,
    `Your adoption request for ${adoptionRequest.pet?.name || 'the pet'} has been ${statusMessage}`,
    'adoption_status',
    adoptionRequest._id,
    'AdoptionRequest'
  );

  sendSuccess(res, adoptionRequest, `Request successfully ${status}`);
});
