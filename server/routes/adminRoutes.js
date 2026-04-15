const express = require('express');
const router = express.Router();
const { getAllUsers } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/users', protect, authorizeRoles('admin'), getAllUsers);

module.exports = router;
