const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/profile', ensureAuthenticated, userController.getProfile);
router.get('/profile/edit', ensureAuthenticated, userController.getEditProfile);
router.post('/profile/edit', ensureAuthenticated, userController.postEditProfile);
router.get('/profile/saved', ensureAuthenticated, userController.getSavedProducts);
router.get('/users/:id', userController.getPublicProfile);

module.exports = router;
