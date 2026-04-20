import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

// Get user notifications
export const getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 20, unreadOnly = false } = req.query;

  const filter = { user: userId };
  if (unreadOnly === 'true') {
    filter.isRead = false;
  }

  const notifications = await Notification.find(filter)
    .populate('relatedId')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  const total = await Notification.countDocuments(filter);

  sendSuccess(res, {
    notifications,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  }, 'Notifications retrieved successfully');
});

// Mark notification as read
export const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    return sendError(res, 'Notification not found', HTTP_STATUS.NOT_FOUND);
  }

  sendSuccess(res, notification, 'Notification marked as read');
});

// Mark all notifications as read
export const markAllAsRead = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  await Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true }
  );

  sendSuccess(res, null, 'All notifications marked as read');
});

// Get unread count
export const getUnreadCount = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const unreadCount = await Notification.countDocuments({
    user: userId,
    isRead: false
  });

  sendSuccess(res, { unreadCount }, 'Unread notification count retrieved successfully');
});

// Create notification (internal function)
export const createNotification = async (userId, title, message, type = 'system', relatedId = null, relatedModel = null) => {
  const notification = new Notification({
    user: userId,
    title,
    message,
    type,
    relatedId,
    relatedModel,
  });

  await notification.save();
  return notification;
};