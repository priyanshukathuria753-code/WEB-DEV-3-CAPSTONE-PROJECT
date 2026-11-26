const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    slotNumber: {
      type: String,
      required: [true, 'Slot number is required'],
      trim: true,
      uppercase: true,
    },
    lot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lot',
      required: [true, 'Lot reference is required'],
    },
  },
  { timestamps: true }
);

// Index on lot for fast slot lookups and unique slotNumber per lot
slotSchema.index({ lot: 1 });
slotSchema.index({ lot: 1, slotNumber: 1 }, { unique: true });

module.exports = mongoose.model('Slot', slotSchema);
