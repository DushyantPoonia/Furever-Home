import mongoose from 'mongoose';
import { PET_TYPES } from '../utils/constants.js';

const petSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  age: {
    type: Number,
    min: 0,
  },
  breed: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: PET_TYPES,
  },
  description: {
    type: String,
    trim: true,
  },
  temperament: {
    type: String,
    enum: ['calm', 'energetic', 'friendly', 'independent', 'playful', 'protective', 'aggressive'],
  },
  activityLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
  },
  goodWithKids: {
    type: Boolean,
    default: true,
  },
  image: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/.test(v) || /^data:image\/[a-zA-Z+.-]+;base64,/.test(v);
      },
      message: 'Image must be a valid URL or uploaded image data',
    },
  },
  location: {
    type: String,
    trim: true,
  },
  adopted: {
    type: Boolean,
    default: false,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Pet = mongoose.model('Pet', petSchema);

export default Pet;
