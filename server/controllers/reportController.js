const Reservation = require('../models/Reservation');
const Slot = require('../models/Slot');

/**
 * GET /api/reports/revenue
 * Aggregation pipeline calculating revenue and completed bookings per lot.
 */
const getRevenueReport = async (req, res, next) => {
  try {
    const pipeline = [
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$lot',
          totalRevenue: { $sum: '$fee' },
          completedBookings: { $sum: 1 },
          averageFee: { $avg: '$fee' },
        },
      },
      {
        $lookup: {
          from: 'lots',
          localField: '_id',
          foreignField: '_id',
          as: 'lotInfo',
        },
      },
      { $unwind: '$lotInfo' },
    ];

    if (req.user.role === 'manager') {
      pipeline.push({
        $match: { 'lotInfo.manager': req.user._id },
      });
    }

    pipeline.push(
      {
        $project: {
          _id: 0,
          lotId: '$_id',
          lotName: '$lotInfo.name',
          address: '$lotInfo.address',
          hourlyRate: '$lotInfo.hourlyRate',
          totalRevenue: 1,
          completedBookings: 1,
          averageFee: { $round: ['$averageFee', 2] },
        },
      },
      { $sort: { totalRevenue: -1 } }
    );

    const report = await Reservation.aggregate(pipeline);

    const grandTotalRevenue = report.reduce(
      (sum, item) => sum + item.totalRevenue,
      0
    );
    const totalCompletedBookings = report.reduce(
      (sum, item) => sum + item.completedBookings,
      0
    );

    res.status(200).json({
      success: true,
      summary: {
        grandTotalRevenue,
        totalCompletedBookings,
      },
      report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/occupancy
 * Aggregation pipeline calculating total, occupied, and available slots per lot.
 */
const getOccupancyReport = async (req, res, next) => {
  try {
    const pipeline = [
      {
        $lookup: {
          from: 'reservations',
          let: { slotId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$slot', '$$slotId'] },
                    { $eq: ['$status', 'active'] },
                  ],
                },
              },
            },
          ],
          as: 'activeReservations',
        },
      },
      {
        $group: {
          _id: '$lot',
          totalSlots: { $sum: 1 },
          occupiedSlots: {
            $sum: {
              $cond: [{ $gt: [{ $size: '$activeReservations' }, 0] }, 1, 0],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'lots',
          localField: '_id',
          foreignField: '_id',
          as: 'lotInfo',
        },
      },
      { $unwind: '$lotInfo' },
    ];

    if (req.user.role === 'manager') {
      pipeline.push({
        $match: { 'lotInfo.manager': req.user._id },
      });
    }

    pipeline.push(
      {
        $project: {
          _id: 0,
          lotId: '$_id',
          lotName: '$lotInfo.name',
          address: '$lotInfo.address',
          hourlyRate: '$lotInfo.hourlyRate',
          totalSlots: 1,
          occupiedSlots: 1,
          availableSlots: { $subtract: ['$totalSlots', '$occupiedSlots'] },
          occupancyPercent: {
            $cond: [
              { $eq: ['$totalSlots', 0] },
              0,
              {
                $round: [
                  {
                    $multiply: [
                      { $divide: ['$occupiedSlots', '$totalSlots'] },
                      100,
                    ],
                  },
                  1,
                ],
              },
            ],
          },
        },
      },
      { $sort: { lotName: 1 } }
    );

    const report = await Slot.aggregate(pipeline);

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRevenueReport, getOccupancyReport };
