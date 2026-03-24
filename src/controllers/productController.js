const Product = require('../models/Product');
const Category = require('../models/Category');
const Board = require('../models/Board');
const User = require('../models/User');

// GET / - Home page
exports.getHome = async (req, res) => {
  try {
    const [featured, trending, categories, newArrivals] = await Promise.all([
      Product.find({ isFeatured: true, isActive: true })
        .populate('category')
        .limit(8)
        .sort('-createdAt'),
      Product.find({ isTrending: true, isActive: true })
        .populate('category')
        .limit(12)
        .sort('-saves'),
      Category.find({ isActive: true, parent: null }).limit(12).sort('sortOrder'),
      Product.find({ isActive: true })
        .populate('category')
        .limit(16)
        .sort('-createdAt'),
    ]);

    res.render('pages/home', {
      title: 'MyCozyCart - Discover Your Perfect Products',
      featured,
      trending,
      categories,
      newArrivals,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Home error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};

// GET /products - All products
exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const { category, sort, min, max, search, tag } = req.query;

    const filter = { isActive: true };

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filter.category = cat._id;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (tag) {
      filter.tags = tag;
    }

    if (min || max) {
      filter['price.discounted'] = {};
      if (min) filter['price.discounted'].$gte = parseFloat(min);
      if (max) filter['price.discounted'].$lte = parseFloat(max);
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price-asc') sortOption = { 'price.discounted': 1 };
    if (sort === 'price-desc') sortOption = { 'price.discounted': -1 };
    if (sort === 'popular') sortOption = { saves: -1 };
    if (sort === 'rating') sortOption = { 'rating.average': -1 };

    const [products, total, categories] = await Promise.all([
      Product.find(filter).populate('category').sort(sortOption).skip(skip).limit(limit),
      Product.countDocuments(filter),
      Category.find({ isActive: true, parent: null }).sort('sortOrder'),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.render('pages/products/index', {
      title: 'Shop All Products - MyCozyCart',
      products,
      categories,
      currentPage: page,
      totalPages,
      total,
      query: req.query,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Products error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};

// GET /products/:slug - Product detail
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate('category');

    if (!product) {
      return res.status(404).render('pages/404', {
        title: 'Product Not Found',
        user: req.user || null,
      });
    }

    // Increment view count
    await Product.findByIdAndUpdate(product._id, { $inc: { views: 1 } });

    const related = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      isActive: true,
    })
      .populate('category')
      .limit(8);

    let userBoards = [];
    if (req.user) {
      userBoards = await Board.find({ user: req.user._id });
    }

    const isSaved = req.user ? req.user.savedProducts.includes(product._id.toString()) : false;

    res.render('pages/products/detail', {
      title: `${product.title} - MyCozyCart`,
      product,
      related,
      userBoards,
      isSaved,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Product detail error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};

// POST /products/:id/save - Save product
exports.saveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const user = req.user;
    const isSaved = user.savedProducts.includes(product._id);

    if (isSaved) {
      user.savedProducts.pull(product._id);
      await Product.findByIdAndUpdate(product._id, { $inc: { saves: -1 } });
    } else {
      user.savedProducts.push(product._id);
      await Product.findByIdAndUpdate(product._id, { $inc: { saves: 1 } });
    }

    await user.save();

    res.json({
      success: true,
      saved: !isSaved,
      saves: product.saves + (isSaved ? -1 : 1),
    });
  } catch (error) {
    console.error('Save product error:', error);
    res.status(500).json({ success: false, message: 'Failed to save product' });
  }
};

// POST /products/:id/click - Track affiliate click
exports.trackClick = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false });
    }

    await Product.findByIdAndUpdate(product._id, { $inc: { clicks: 1 } });

    res.json({ success: true, url: product.amazonAffiliateUrl });
  } catch (error) {
    console.error('Track click error:', error);
    res.status(500).json({ success: false });
  }
};

// GET /categories/:slug - Category page
exports.getCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) {
      return res.status(404).render('pages/404', { title: 'Category Not Found', user: req.user || null });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const [products, total, categories] = await Promise.all([
      Product.find({ category: category._id, isActive: true })
        .populate('category')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Product.countDocuments({ category: category._id, isActive: true }),
      Category.find({ isActive: true, parent: null }).sort('sortOrder'),
    ]);

    res.render('pages/products/index', {
      title: `${category.name} - MyCozyCart`,
      products,
      categories,
      currentCategory: category,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total,
      query: req.query,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Category error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};

// GET /search
exports.search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.redirect('/products');

    const products = await Product.find(
      { $text: { $search: q }, isActive: true },
      { score: { $meta: 'textScore' } }
    )
      .populate('category')
      .sort({ score: { $meta: 'textScore' } })
      .limit(24);

    res.render('pages/search', {
      title: `Search: "${q}" - MyCozyCart`,
      products,
      query: q,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Search error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};
