const Slot = require('../models/Slot');
const Reservation = require('../models/Reservation');

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

/**
 * POST /api/reservations
 * Book a parking slot for a time window with overlap prevention (driver only).
 */
const createReservation = async (req, res, next) => {
  try {
    const { slotId, startTime, endTime, vehicleNumber } = req.body;

    if (!slotId || !startTime || !endTime) {
      return next(
        createError('slotId, startTime, and endTime are required', 400)
      );
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return next(createError('Invalid startTime or endTime date', 400));
    }

    if (end <= start) {
      return next(createError('endTime must be after startTime', 400));
    }

    const slot = await Slot.findById(slotId).populate('lot');
    if (!slot) {
      return next(createError('Parking slot not found', 404));
    }

    // Check overlapping active bookings for this slot
    const clash = await Reservation.findOne({
      slot: slot._id,
      status: 'active',
      startTime: { $lt: end },
      endTime: { $gt: start },
    });

    if (clash) {
      return next(
        createError(
          'This slot is already booked for the selected time window',
          409
        )
      );
    }

    const reservation = await Reservation.create({
      user: req.user._id,
      slot: slot._id,
      lot: slot.lot._id,
      vehicleNumber: vehicleNumber || '',
      startTime: start,
      endTime: end,
      status: 'active',
      fee: 0,
    });

    const populated = await Reservation.findById(reservation._id)
      .populate('lot', 'name address hourlyRate')
      .populate('slot', 'slotNumber');

    const io = req.app.get('io');
    if (io) {
      io.emit('slotUpdated', {
        lotId: slot.lot._id.toString(),
        slotId: slot._id.toString(),
        action: 'reserved',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Slot reserved successfully',
      reservation: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reservations/my
 * Get all reservations belonging to the logged-in user.
 */
const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate('lot', 'name address hourlyRate')
      .populate('slot', 'slotNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/reservations/:id/cancel
 * Cancel an active reservation (owner or admin).
 */
const cancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return next(createError('Reservation not found', 404));
    }

    if (
      reservation.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(
        createError('You are not authorized to cancel this reservation', 403)
      );
    }

    if (reservation.status !== 'active') {
      return next(
        createError(
          `Cannot cancel a reservation that is already ${reservation.status}`,
          400
        )
      );
    }

    reservation.status = 'cancelled';
    await reservation.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('slotUpdated', {
        lotId: reservation.lot.toString(),
        slotId: reservation.slot.toString(),
        action: 'cancelled',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully',
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/reservations/:id/exit
 * Complete parking session and calculate fee on exit:
 * fee = ceil(hours parked) * lot.hourlyRate (minimum 1 hour).
 */
const exitReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate(
      'lot',
      'name address hourlyRate'
    );

    if (!reservation) {
      return next(createError('Reservation not found', 404));
    }

    if (
      reservation.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(
        createError('You are not authorized to exit this reservation', 403)
      );
    }

    if (reservation.status !== 'active') {
      return next(
        createError(
          `Cannot exit a reservation that is already ${reservation.status}`,
          400
        )
      );
    }

    const exitTime = new Date();
    const durationMs = Math.max(0, exitTime - reservation.startTime);
    const hours = Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60)));
    const calculatedFee = hours * reservation.lot.hourlyRate;

    reservation.status = 'completed';
    reservation.fee = calculatedFee;
    await reservation.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('slotUpdated', {
        lotId: reservation.lot._id.toString(),
        slotId: reservation.slot.toString(),
        action: 'exited',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Exit recorded and parking fee calculated',
      hoursBilled: hours,
      fee: calculatedFee,
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  cancelReservation,
  exitReservation,
};
