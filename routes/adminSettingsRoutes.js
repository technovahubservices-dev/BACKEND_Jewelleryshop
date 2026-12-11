const express = require('express');
const router = express.Router();
const { getAdminSettings, updateAdminSettings } = require('../controllers/adminSettingsController');
const { changePassword } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(admin, getAdminSettings)
  .put(admin, updateAdminSettings);

router.put('/password', admin, changePassword);

module.exports = router;
