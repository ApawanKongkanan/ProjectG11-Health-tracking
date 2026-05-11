const mongoose = require('mongoose');

const moodLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  moodKey: {
    type: String,
    enum: ['joyful', 'calm', 'neutral', 'stressed', 'sad'],
    required: true,
  },
  moodLabel: {
    type: String,
    required: true,
  },
  note: {
    type: String,
    trim: true,
    maxlength: 280,
    default: '',
  },
  color: {
    type: String,
    default: '',
  },
  date: {
    type: String,
    required: true,
  },
  recordedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

moodLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('MoodLog', moodLogSchema);
