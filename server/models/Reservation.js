const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true, index: true }, // index speeds up overlap check
  lot: { type: mongoose.Schema.Types.ObjectId, ref: 'Lot', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { type: String, enum: ['booked', 'completed', 'cancelled'], default: 'booked' },
  fee: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);
