const express = require('express');
const {
  createReservation,
  getMyReservations,
  cancelReservation,
  exitReservation,
} = require('../controllers/reservationController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', allowRoles('driver'), createReservation);
router.get('/my', getMyReservations);
router.patch('/:id/cancel', cancelReservation);
router.patch('/:id/exit', exitReservation);

module.exports = router;
