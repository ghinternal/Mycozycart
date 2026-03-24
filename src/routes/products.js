const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/', productController.getProducts);
router.get('/search', productController.search);
router.get('/:slug', productController.getProduct);
router.post('/:id/save', ensureAuthenticated, productController.saveProduct);
router.post('/:id/click', productController.trackClick);

module.exports = router;
