const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { ensureAuthenticated, ensureAdmin } = require('../middleware/auth');

router.use(ensureAuthenticated, ensureAdmin);

router.get('/', adminController.getDashboard);
router.get('/products', adminController.getAdminProducts);
router.get('/products/new', adminController.getNewProduct);
router.post('/products', adminController.createProduct);
router.get('/products/:id/edit', adminController.getEditProduct);
router.post('/products/:id/edit', adminController.updateProduct);
router.post('/products/:id/delete', adminController.deleteProduct);
router.get('/categories', adminController.getCategories);
router.post('/categories', adminController.createCategory);
router.get('/users', adminController.getUsers);

module.exports = router;
