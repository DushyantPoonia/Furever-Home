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
  image: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/.test(v);
      },
      message: 'Image must be a valid URL',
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Pet = mongoose.model('Pet', petSchema);

export default Pet;
