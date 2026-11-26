const Reservation = require('../models/Reservation');
const Slot = require('../models/Slot');

exports.bookSlot = async (req, res, next) => {
  try {
    const { slotId, startTime, endTime } = req.body;
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start) || isNaN(end)) return res.status(400).json({ message: 'Valid start and end time required' });
    if (start >= end) return res.status(400).json({ message: 'End time must be after start time' });

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    // overlap check: old booking starts before our end AND ends after our start
    const clash = await Reservation.findOne({
      slot: slotId,
      status: 'booked',
      startTime: { $lt: end },
      endTime: { $gt: start }
    });
    if (clash) return res.status(409).json({ message: 'Slot already booked for this time' });

    const reservation = await Reservation.create({
      user: req.user._id, slot: slotId, lot: slot.lot, startTime: start, endTime: end
    });
    req.app.get('io').emit('slotUpdated', { slotId });
    res.status(201).json(reservation);
  } catch (err) { next(err); }
};

exports.myReservations = async (req, res, next) => {
  try {
    const list = await Reservation.find({ user: req.user._id })
      .populate('slot', 'slotNumber').populate('lot', 'name hourlyRate').sort('-startTime');
    res.json(list);
  } catch (err) { next(err); }
};

exports.cancelReservation = async (req, res, next) => {
  try {
    const r = await Reservation.findById(req.params.id);
    if (!r || r.user.toString() !== req.user._id.toString()) return res.status(404).json({ message: 'Reservation not found' });
    if (r.status !== 'booked') return res.status(400).json({ message: 'Only booked reservations can be cancelled' });
    r.status = 'cancelled';
    await r.save();
    req.app.get('io').emit('slotUpdated', { slotId: r.slot });
    res.json(r);
  } catch (err) { next(err); }
};

// driver leaves the lot -> fee = hours x hourly rate
exports.exitSlot = async (req, res, next) => {
  try {
    const r = await Reservation.findById(req.params.id).populate('lot');
    if (!r || r.user.toString() !== req.user._id.toString()) return res.status(404).json({ message: 'Reservation not found' });
    if (r.status !== 'booked') return res.status(400).json({ message: 'Reservation is not active' });

    const hours = Math.max(1, Math.ceil((Date.now() - r.startTime) / (1000 * 60 * 60))); // minimum 1 hour
    r.fee = hours * r.lot.hourlyRate;
    r.status = 'completed';
    await r.save();
    req.app.get('io').emit('slotUpdated', { slotId: r.slot });
    res.json(r);
  } catch (err) { next(err); }
};
