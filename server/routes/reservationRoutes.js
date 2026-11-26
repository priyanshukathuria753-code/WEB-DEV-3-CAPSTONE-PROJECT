const router = require('express').Router();
const { bookSlot, myReservations, cancelReservation, exitSlot } = require('../controllers/reservationController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

router.post('/', protect, allowRoles('driver'), bookSlot);
router.get('/my', protect, myReservations);
router.patch('/:id/cancel', protect, cancelReservation);
router.patch('/:id/exit', protect, exitSlot);

module.exports = router;
