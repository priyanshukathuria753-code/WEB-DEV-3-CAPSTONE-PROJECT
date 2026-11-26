const express = require('express');
const {
  getRevenueReport,
  getOccupancyReport,
} = require('../controllers/reportController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, allowRoles('manager', 'admin'));

router.get('/revenue', getRevenueReport);
router.get('/occupancy', getOccupancyReport);

module.exports = router;
