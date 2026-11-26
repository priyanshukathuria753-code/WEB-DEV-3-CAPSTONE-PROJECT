const express = require('express');
const {
  getLots,
  createLot,
  addSlot,
  getLotSlots,
} = require('../controllers/lotController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getLots);
router.post('/', allowRoles('manager', 'admin'), createLot);
router.post('/:id/slots', allowRoles('manager', 'admin'), addSlot);
router.get('/:id/slots', getLotSlots);

module.exports = router;
