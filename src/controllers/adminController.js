const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const Board = require('../models/Board');

// GET /admin
exports.getDashboard = async (req, res) => {
  try {
    const [totalProducts, totalUsers, totalCategories, recentProducts] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Category.countDocuments(),
      Product.find().populate('category').sort('-createdAt').limit(10),
    ]);

    const topProducts = await Product.find().sort('-clicks').limit(5);
    const mostSaved = await Product.find().sort('-saves').limit(5);

    res.render('pages/admin/dashboard', {
      title: 'Admin Dashboard - MyCozyCart',
      totalProducts,
      totalUsers,
      totalCategories,
      recentProducts,
      topProducts,
      mostSaved,
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};

// GET /admin/products
exports.getAdminProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const [products, total, categories] = await Promise.all([
      Product.find().populate('category').sort('-createdAt').skip(skip).limit(limit),
      Product.countDocuments(),
      Category.find({ parent: null }).sort('sortOrder'),
    ]);

    res.render('pages/admin/products', {
      title: 'Manage Products - Admin',
      products,
      categories,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Admin products error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};

// GET /admin/products/new
exports.getNewProduct = async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('name');
  res.render('pages/admin/product-form', {
    title: 'Add Product - Admin',
    product: null,
    categories,
    user: req.user,
    messages: { error: req.flash('error'), success: req.flash('success') },
  });
};

// POST /admin/products
exports.createProduct = async (req, res) => {
  try {
    const {
      title, description, originalPrice, discountedPrice, currency,
      category, tags, amazonAffiliateUrl, amazonAsin, brand,
      isFeatured, isTrending, imageUrls, metaTitle, metaDescription,
    } = req.body;

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const images = imageUrls
      ? imageUrls.split('\n').filter(Boolean).map((url, i) => ({
          url: url.trim(),
          alt: title,
          isPrimary: i === 0,
        }))
      : [];

    await Product.create({
      title,
      description,
      price: {
        original: parseFloat(originalPrice),
        discounted: discountedPrice ? parseFloat(discountedPrice) : parseFloat(originalPrice),
        currency: currency || 'INR',
      },
      images,
      category,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      amazonAffiliateUrl,
      amazonAsin,
      brand,
      isFeatured: isFeatured === 'on',
      isTrending: isTrending === 'on',
      slug,
      metaTitle,
      metaDescription,
    });

    req.flash('success', 'Product created successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Create product error:', error);
    req.flash('error', 'Failed to create product: ' + error.message);
    res.redirect('/admin/products/new');
  }
};

// GET /admin/products/:id/edit
exports.getEditProduct = async (req, res) => {
  try {
    const [product, categories] = await Promise.all([
      Product.findById(req.params.id),
      Category.find({ isActive: true }).sort('name'),
    ]);

    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/admin/products');
    }

    res.render('pages/admin/product-form', {
      title: 'Edit Product - Admin',
      product,
      categories,
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Edit product error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};

// POST /admin/products/:id/edit
exports.updateProduct = async (req, res) => {
  try {
    const {
      title, description, originalPrice, discountedPrice, currency,
      category, tags, amazonAffiliateUrl, amazonAsin, brand,
      isFeatured, isTrending, imageUrls, metaTitle, metaDescription, isActive,
    } = req.body;

    const images = imageUrls
      ? imageUrls.split('\n').filter(Boolean).map((url, i) => ({
          url: url.trim(),
          alt: title,
          isPrimary: i === 0,
        }))
      : [];

    await Product.findByIdAndUpdate(req.params.id, {
      title,
      description,
      price: {
        original: parseFloat(originalPrice),
        discounted: discountedPrice ? parseFloat(discountedPrice) : parseFloat(originalPrice),
        currency: currency || 'INR',
      },
      images,
      category,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      amazonAffiliateUrl,
      amazonAsin,
      brand,
      isFeatured: isFeatured === 'on',
      isTrending: isTrending === 'on',
      isActive: isActive === 'on',
      metaTitle,
      metaDescription,
    });

    req.flash('success', 'Product updated successfully');
    res.redirect('/admin/products');
  } catch (error) {
    console.error('Update product error:', error);
    req.flash('error', 'Failed to update product');
    res.redirect(`/admin/products/${req.params.id}/edit`);
  }
};

// DELETE /admin/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    req.flash('success', 'Product deleted');
    res.redirect('/admin/products');
  } catch (error) {
    req.flash('error', 'Failed to delete product');
    res.redirect('/admin/products');
  }
};

// GET /admin/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().populate('parent').sort('sortOrder');
    res.render('pages/admin/categories', {
      title: 'Manage Categories - Admin',
      categories,
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Admin categories error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};

// POST /admin/categories
exports.createCategory = async (req, res) => {
  try {
    const { name, description, icon, image, parent, sortOrder } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    await Category.create({
      name,
      slug,
      description,
      icon,
      image,
      parent: parent || null,
      sortOrder: parseInt(sortOrder) || 0,
    });

    req.flash('success', 'Category created successfully');
    res.redirect('/admin/categories');
  } catch (error) {
    console.error('Create category error:', error);
    req.flash('error', 'Failed to create category: ' + error.message);
    res.redirect('/admin/categories');
  }
};

// GET /admin/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort('-createdAt').limit(50);
    res.render('pages/admin/users', {
      title: 'Manage Users - Admin',
      users,
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Admin users error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};
