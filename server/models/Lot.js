const mongoose = require('mongoose');

const lotSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Lot name is required'] },
  address: { type: String, required: [true, 'Address is required'] },
  hourlyRate: { type: Number, required: true, min: [1, 'Rate must be at least 1'] },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } // relationship
}, { timestamps: true });

module.exports = mongoose.model('Lot', lotSchema);
