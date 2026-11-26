const router = require('express').Router();
const { createLot, getLots, addSlot, getSlots } = require('../controllers/lotController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

router.get('/', protect, getLots);
router.get('/:id/slots', protect, getSlots);
router.post('/', protect, allowRoles('manager', 'admin'), createLot);        // RBAC
router.post('/:id/slots', protect, allowRoles('manager', 'admin'), addSlot); // RBAC

module.exports = router;
