const Lot = require('../models/Lot');
const Slot = require('../models/Slot');
const Reservation = require('../models/Reservation');

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

/**
 * GET /api/lots
 * List all parking lots with total slot counts and active reservation counts.
 */
const getLots = async (req, res, next) => {
  try {
    const lots = await Lot.find()
      .populate('manager', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const lotIds = lots.map((lot) => lot._id);

    const [slotCounts, activeCounts] = await Promise.all([
      Slot.aggregate([
        { $match: { lot: { $in: lotIds } } },
        { $group: { _id: '$lot', totalSlots: { $sum: 1 } } },
      ]),
      Reservation.aggregate([
        { $match: { lot: { $in: lotIds }, status: 'active' } },
        { $group: { _id: '$lot', activeBookings: { $sum: 1 } } },
      ]),
    ]);

    const slotCountMap = new Map(
      slotCounts.map((item) => [item._id.toString(), item.totalSlots])
    );
    const activeCountMap = new Map(
      activeCounts.map((item) => [item._id.toString(), item.activeBookings])
    );

    const enrichedLots = lots.map((lot) => {
      const id = lot._id.toString();
      return {
        ...lot,
        totalSlots: slotCountMap.get(id) || 0,
        activeBookings: activeCountMap.get(id) || 0,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedLots.length,
      lots: enrichedLots,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/lots
 * Create a new parking lot (manager or admin).
 * Optionally auto-creates initial slots if initialSlots count is passed.
 */
const createLot = async (req, res, next) => {
  try {
    const { name, address, hourlyRate, initialSlots } = req.body;

    if (!name || !address || hourlyRate === undefined) {
      return next(
        createError('Lot name, address, and hourlyRate are required', 400)
      );
    }

    const lot = await Lot.create({
      name,
      address,
      hourlyRate: Number(hourlyRate),
      manager: req.user._id,
    });

    const count = Number(initialSlots) || 0;
    if (count > 0 && count <= 50) {
      const slotsToCreate = Array.from({ length: count }, (_, idx) => ({
        slotNumber: `A${idx + 1}`,
        lot: lot._id,
      }));
      await Slot.insertMany(slotsToCreate);
    }

    res.status(201).json({
      success: true,
      message: 'Parking lot created successfully',
      lot,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/lots/:id/slots
 * Add a new slot to a parking lot (manager or admin).
 */
const addSlot = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { slotNumber } = req.body;

    if (!slotNumber) {
      return next(createError('slotNumber is required', 400));
    }

    const lot = await Lot.findById(id);
    if (!lot) {
      return next(createError('Parking lot not found', 404));
    }

    if (
      req.user.role === 'manager' &&
      lot.manager.toString() !== req.user._id.toString()
    ) {
      return next(
        createError('You can only add slots to parking lots you manage', 403)
      );
    }

    const slot = await Slot.create({
      slotNumber,
      lot: lot._id,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('slotUpdated', {
        lotId: lot._id.toString(),
        slotId: slot._id.toString(),
        action: 'slot_added',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Parking slot added successfully',
      slot,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/lots/:id/slots?start=&end=
 * Return all slots in a lot along with free/booked status for the requested time window.
 */
const getLotSlots = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { start, end } = req.query;

    const lot = await Lot.findById(id).populate('manager', 'name email');
    if (!lot) {
      return next(createError('Parking lot not found', 404));
    }

    const startDate = start ? new Date(start) : new Date();
    const endDate = end
      ? new Date(end)
      : new Date(startDate.getTime() + 60 * 60 * 1000);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return next(createError('Invalid start or end date format', 400));
    }

    if (endDate <= startDate) {
      return next(createError('End time must be after start time', 400));
    }

    const slots = await Slot.find({ lot: lot._id }).sort({ slotNumber: 1 }).lean();

    // Overlap condition: existing.startTime < new.endTime AND existing.endTime > new.startTime
    const overlappingReservations = await Reservation.find({
      lot: lot._id,
      status: 'active',
      startTime: { $lt: endDate },
      endTime: { $gt: startDate },
    })
      .select('slot startTime endTime user')
      .lean();

    const reservationBySlot = new Map();
    for (const r of overlappingReservations) {
      reservationBySlot.set(r.slot.toString(), {
        reservationId: r._id,
        startTime: r.startTime,
        endTime: r.endTime,
      });
    }

    const formattedSlots = slots.map((slot) => {
      const conflict = reservationBySlot.get(slot._id.toString()) || null;
      return {
        ...slot,
        isBooked: Boolean(conflict),
        conflict,
      };
    });

    res.status(200).json({
      success: true,
      lot,
      window: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      },
      slots: formattedSlots,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLots, createLot, addSlot, getLotSlots };
