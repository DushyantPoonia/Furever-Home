import Story from '../models/Story.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendError, sendSuccess } from '../utils/errorHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

const formatStory = (story, viewerId = null) => {
  const likedBy = (story.likedBy || []).map((entry) => String(entry));
  const viewerIdString = viewerId ? String(viewerId) : null;

  return {
    _id: story._id,
    title: story.title || '',
    petName: story.petName,
    content: story.content,
    image: story.image,
    likes: likedBy.length,
    viewerHasLiked: viewerIdString ? likedBy.includes(viewerIdString) : false,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt,
    author: story.author
      ? {
          _id: story.author._id,
          name: story.author.name,
          role: story.author.role,
        }
      : null,
    comments: (story.comments || []).map((comment) => ({
      _id: comment._id,
      text: comment.text,
      createdAt: comment.createdAt,
      user: comment.user
        ? {
            _id: comment.user._id,
            name: comment.user.name,
            role: comment.user.role,
          }
        : null,
    })),
  };
};

const getPopulatedStory = (id) =>
  Story.findById(id)
    .populate('author', 'name role')
    .populate('comments.user', 'name role');

export const getStories = asyncHandler(async (req, res) => {
  const stories = await Story.find({})
    .populate('author', 'name role')
    .populate('comments.user', 'name role')
    .sort({ createdAt: -1 });

  sendSuccess(
    res,
    { stories: stories.map((story) => formatStory(story, req.user?._id)) },
    'Stories retrieved successfully'
  );
});

export const createStory = asyncHandler(async (req, res) => {
  const { petName, title = '', content, image = '' } = req.body;

  if (!petName?.trim() || !content?.trim()) {
    return sendError(res, 'Pet name and story content are required', HTTP_STATUS.BAD_REQUEST);
  }

  const story = await Story.create({
    author: req.user._id,
    petName: petName.trim(),
    title: title.trim(),
    content: content.trim(),
    image: image.trim(),
  });

  const populatedStory = await getPopulatedStory(story._id);

  sendSuccess(
    res,
    { story: formatStory(populatedStory, req.user?._id) },
    'Story posted successfully',
    HTTP_STATUS.CREATED
  );
});

export const addStoryComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text?.trim()) {
    return sendError(res, 'Comment text is required', HTTP_STATUS.BAD_REQUEST);
  }

  const story = await Story.findById(id);
  if (!story) {
    return sendError(res, 'Story not found', HTTP_STATUS.NOT_FOUND);
  }

  story.comments.push({
    user: req.user._id,
    text: text.trim(),
  });

  await story.save();

  const populatedStory = await getPopulatedStory(id);
  sendSuccess(res, { story: formatStory(populatedStory, req.user?._id) }, 'Comment added successfully');
});

export const deleteStoryComment = asyncHandler(async (req, res) => {
  const { id, commentId } = req.params;
  const story = await Story.findById(id);

  if (!story) {
    return sendError(res, 'Story not found', HTTP_STATUS.NOT_FOUND);
  }

  const comment = story.comments.id(commentId);
  if (!comment) {
    return sendError(res, 'Comment not found', HTTP_STATUS.NOT_FOUND);
  }

  const canDeleteComment = String(comment.user) === String(req.user._id) || String(story.author) === String(req.user._id);

  if (!canDeleteComment) {
    return sendError(res, 'You can only delete your own comment', HTTP_STATUS.FORBIDDEN);
  }

  comment.deleteOne();
  await story.save();

  const populatedStory = await getPopulatedStory(id);
  sendSuccess(res, { story: formatStory(populatedStory, req.user?._id) }, 'Comment deleted successfully');
});

export const toggleStoryLike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const story = await Story.findById(id);

  if (!story) {
    return sendError(res, 'Story not found', HTTP_STATUS.NOT_FOUND);
  }

  const userId = String(req.user._id);
  const alreadyLiked = story.likedBy.some((entry) => String(entry) === userId);

  if (alreadyLiked) {
    story.likedBy = story.likedBy.filter((entry) => String(entry) !== userId);
  } else {
    story.likedBy.push(req.user._id);
  }

  await story.save();

  const populatedStory = await getPopulatedStory(id);
  sendSuccess(
    res,
    { story: formatStory(populatedStory, req.user?._id) },
    alreadyLiked ? 'Story unliked' : 'Story liked'
  );
});

export const deleteStory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const story = await Story.findById(id);

  if (!story) {
    return sendError(res, 'Story not found', HTTP_STATUS.NOT_FOUND);
  }

  if (String(story.author) !== String(req.user._id)) {
    return sendError(res, 'You can only delete your own stories', HTTP_STATUS.FORBIDDEN);
  }

  await Story.findByIdAndDelete(id);
  sendSuccess(res, null, 'Story deleted successfully');
});
