const Lot = require('../models/Lot');
const Slot = require('../models/Slot');
const Reservation = require('../models/Reservation');

exports.createLot = async (req, res, next) => {
  try {
    const { name, address, hourlyRate } = req.body;
    const lot = await Lot.create({ name, address, hourlyRate, manager: req.user._id });
    res.status(201).json(lot);
  } catch (err) { next(err); }
};

exports.getLots = async (req, res, next) => {
  try {
    const lots = await Lot.find().populate('manager', 'name');
    res.json(lots);
  } catch (err) { next(err); }
};

exports.addSlot = async (req, res, next) => {
  try {
    const lot = await Lot.findById(req.params.id);
    if (!lot) return res.status(404).json({ message: 'Lot not found' });
    const slot = await Slot.create({ slotNumber: req.body.slotNumber, lot: lot._id });
    req.app.get('io').emit('slotUpdated', { slotId: slot._id });
    res.status(201).json(slot);
  } catch (err) { next(err); }
};

// returns slots of a lot, each marked booked / free for the asked time window
exports.getSlots = async (req, res, next) => {
  try {
    const start = new Date(req.query.start || Date.now());
    const end = new Date(req.query.end || Date.now() + 60 * 60 * 1000);

    const slots = await Slot.find({ lot: req.params.id }).sort('slotNumber');
    const busy = await Reservation.find({
      lot: req.params.id,
      status: 'booked',
      startTime: { $lt: end },
      endTime: { $gt: start }
    });
    const busyIds = busy.map((r) => r.slot.toString());

    res.json(slots.map((s) => ({ _id: s._id, slotNumber: s.slotNumber, booked: busyIds.includes(s._id.toString()) })));
  } catch (err) { next(err); }
};
