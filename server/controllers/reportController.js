const Reservation = require('../models/Reservation');

// total revenue and number of bookings per lot (aggregation)
exports.revenueReport = async (req, res, next) => {
  try {
    const data = await Reservation.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$lot', totalRevenue: { $sum: '$fee' }, bookings: { $sum: 1 } } },
      { $lookup: { from: 'lots', localField: '_id', foreignField: '_id', as: 'lot' } },
      { $unwind: '$lot' },
      { $project: { _id: 0, lotName: '$lot.name', totalRevenue: 1, bookings: 1 } }
    ]);
    res.json(data);
  } catch (err) { next(err); }
};

// how many slots are occupied right now, per lot (aggregation)
exports.occupancyReport = async (req, res, next) => {
  try {
    const now = new Date();
    const data = await Reservation.aggregate([
      { $match: { status: 'booked', startTime: { $lte: now }, endTime: { $gte: now } } },
      { $group: { _id: '$lot', occupiedSlots: { $sum: 1 } } },
      { $lookup: { from: 'lots', localField: '_id', foreignField: '_id', as: 'lot' } },
      { $unwind: '$lot' },
      { $project: { _id: 0, lotName: '$lot.name', occupiedSlots: 1 } }
    ]);
    res.json(data);
  } catch (err) { next(err); }
};
