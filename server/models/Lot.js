const mongoose = require('mongoose');

const lotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Parking lot name is required'],
      trim: true,
      minlength: [2, 'Lot name must be at least 2 characters'],
    },
    address: {
      type: String,
      required: [true, 'Parking lot address is required'],
      trim: true,
      minlength: [4, 'Address must be at least 4 characters'],
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required'],
      min: [1, 'Hourly rate must be at least 1'],
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Lot manager is required'],
    },
  },
  { timestamps: true }
);

lotSchema.index({ manager: 1 });

module.exports = mongoose.model('Lot', lotSchema);
