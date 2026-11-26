const router = require('express').Router();
const { revenueReport, occupancyReport } = require('../controllers/reportController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

router.get('/revenue', protect, allowRoles('manager', 'admin'), revenueReport);
router.get('/occupancy', protect, allowRoles('manager', 'admin'), occupancyReport);

module.exports = router;
