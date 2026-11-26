const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  slotNumber: { type: String, required: [true, 'Slot number is required'] },
  lot: { type: mongoose.Schema.Types.ObjectId, ref: 'Lot', required: true, index: true } // relationship + index
});

module.exports = mongoose.model('Slot', slotSchema);
