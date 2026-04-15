const express = require('express');
const router = express.Router();
const {
  issueBook,
  returnBook,
  getAllTransactions,
  getMyTransactions,
  getDashboardStats,
  getAnalytics,
  exportTransactions,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/', protect, authorizeRoles('admin'), getAllTransactions);
router.get('/my', protect, getMyTransactions);
router.get('/stats', protect, getDashboardStats);
router.get('/analytics', protect, authorizeRoles('admin'), getAnalytics);
router.get('/export', protect, authorizeRoles('admin'), exportTransactions);
router.post('/issue', protect, issueBook);
router.post('/return/:id', protect, returnBook);

module.exports = router;
