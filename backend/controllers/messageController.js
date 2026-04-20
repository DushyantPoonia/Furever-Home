import Message from '../models/Message.js';
import AdoptionRequest from '../models/AdoptionRequest.js';
import { createNotification } from './notificationController.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

// Send a message
export const sendMessage = asyncHandler(async (req, res) => {
  const { adoptionRequestId, content } = req.body;
  const senderId = req.user.id;

  const adoptionRequest = await AdoptionRequest.findById(adoptionRequestId)
    .populate('user', 'name')
    .populate('shelter', 'name')
    .populate('pet', 'name');

  if (!adoptionRequest) {
    return sendError(res, 'Adoption request not found', HTTP_STATUS.NOT_FOUND);
  }

  const isAdopter = adoptionRequest.user._id.toString() === senderId;
  const isShelter = adoptionRequest.shelter._id.toString() === senderId;

  if (!isAdopter && !isShelter) {
    return sendError(res, 'Not authorized to send messages for this adoption request', HTTP_STATUS.FORBIDDEN);
  }

  const receiverId = isAdopter ? adoptionRequest.shelter._id : adoptionRequest.user._id;

  const message = new Message({
    sender: senderId,
    receiver: receiverId,
    adoptionRequest: adoptionRequestId,
    content: content?.trim() || '',
  });

  await message.save();
  await message.populate('sender', 'name');

  await createNotification(
    receiverId,
    'New Message',
    `You have a new message regarding your adoption request for ${adoptionRequest.pet?.name || 'this pet'}`,
    'message',
    message._id,
    'Message'
  );

  sendSuccess(res, message, 'Message sent successfully', HTTP_STATUS.CREATED);
});

// Get messages for an adoption request
export const getMessages = asyncHandler(async (req, res) => {
  const { adoptionRequestId } = req.params;
  const userId = req.user.id;

  const adoptionRequest = await AdoptionRequest.findById(adoptionRequestId);
  if (!adoptionRequest) {
    return sendError(res, 'Adoption request not found', HTTP_STATUS.NOT_FOUND);
  }

  const isAdopter = adoptionRequest.user.toString() === userId;
  const isShelter = adoptionRequest.shelter.toString() === userId;

  if (!isAdopter && !isShelter) {
    return sendError(res, 'Not authorized to view messages for this adoption request', HTTP_STATUS.FORBIDDEN);
  }

  const messages = await Message.find({ adoptionRequest: adoptionRequestId })
    .populate('sender', 'name')
    .sort({ createdAt: 1 });

  await Message.updateMany(
    { adoptionRequest: adoptionRequestId, receiver: userId, isRead: false },
    { isRead: true }
  );

  sendSuccess(res, messages, 'Messages retrieved successfully');
});

// Get unread message count for user
export const getUnreadCount = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const unreadCount = await Message.countDocuments({
    receiver: userId,
    isRead: false
  });

  sendSuccess(res, { unreadCount }, 'Unread message count retrieved successfully');
});