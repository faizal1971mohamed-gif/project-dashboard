const mongoose = require('mongoose');

module.exports = mongoose.model('List', new mongoose.Schema({
  board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
  title: { type: String, required: true, trim: true },
  position: { type: Number, default: 0 },
}, { timestamps: true }));
