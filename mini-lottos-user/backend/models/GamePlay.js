const mongoose = require('mongoose');

const gamePlaySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gameType: { type: String, required: true },
  result: { type: String, enum: ['win', 'lose'], required: true },
  coinsWon: { type: Number, default: 0 },
  coinsCost: { type: Number, default: 0 },
  details: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GamePlay', gamePlaySchema);
