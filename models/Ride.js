const mongoose = require('mongoose');

const RideSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mode: {
    type: String,
    enum: ['normal', 'quest', 'explore', 'challenge'],
    required: true
  },
  xpGained: Number,
  coinsGained: Number,
  distance: {
    type: Number,
    default: 0
  },
  bonusApplied: Boolean,
  isPerfect: {
    type: Boolean,
    default: false
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Ride', RideSchema);