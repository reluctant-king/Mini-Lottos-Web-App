const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['slot-machine', 'dice-roll', 'number-guess', 'spin-wheel'], required: true, unique: true },
  description: { type: String },
  icon: { type: String },
  color: { type: String },
  costPerPlay: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('Game', gameSchema);
