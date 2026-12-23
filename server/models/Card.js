const mongoose = require('mongoose');

module.exports = mongoose.model('Card', new mongoose.Schema({
  board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
  list: { type: mongoose.Schema.Types.ObjectId, ref: 'List', required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  position: { type: Number, default: 0 },
}, { timestamps: true }));
