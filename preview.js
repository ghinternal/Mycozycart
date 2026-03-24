// Preview server — no database needed, uses mock data
require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Mock data
const mockCategories = [
  { _id: '1', name: 'Home Decor', slug: 'home-decor', icon: '🏠', isActive: true },
  { _id: '2', name: 'Beauty', slug: 'beauty', icon: '💄', isActive: true },
  { _id: '3', name: 'Kitchen', slug: 'kitchen', icon: '🍳', isActive: true },
  { _id: '4', name: 'Bedding', slug: 'bedding', icon: '🛏️', isActive: true },
  { _id: '5', name: 'Plants', slug: 'plants', icon: '🌿', isActive: true },
  { _id: '6', name: 'Candles', slug: 'candles', icon: '🕯️', isActive: true },
  { _id: '7', name: 'Jewellery', slug: 'jewellery', icon: '💍', isActive: true },
  { _id: '8', name: 'Stationery', slug: 'stationery', icon: '📓', isActive: true },
];

const mockProducts = [
  {
    _id: 'p1', title: 'Chunky Knit Throw Blanket — Cream White',
    slug: 'chunky-knit-throw-blanket',
    description: 'Wrap yourself in luxury with this handcrafted chunky knit throw. Made from premium merino wool blend, it\'s the perfect addition to any cozy living room or bedroom. The oversized design makes it great for snuggling up on the sofa.',
    price: { original: 89.99, discounted: 64.99, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600', alt: 'Blanket', isPrimary: true }],
    category: { _id: '4', name: 'Bedding', slug: 'bedding' },
    tags: ['cozy', 'blanket', 'knit', 'home'],
    amazonAffiliateUrl: '#', isFeatured: true, isTrending: false, isActive: true,
    rating: { average: 4.8, count: 234 }, saves: 892, views: 3401, clicks: 156,
  },
  {
    _id: 'p2', title: 'Soy Wax Candle Set — Lavender & Vanilla',
    slug: 'soy-wax-candle-set',
    description: 'Create a calming atmosphere with these hand-poured soy wax candles. The set includes two scents: soothing lavender and warm vanilla. Each candle has a 45-hour burn time.',
    price: { original: 38.00, discounted: 28.50, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1602607159153-2eed09a3b0f8?w=600', alt: 'Candle', isPrimary: true }],
    category: { _id: '6', name: 'Candles', slug: 'candles' },
    tags: ['candle', 'aromatherapy', 'gift'],
    amazonAffiliateUrl: '#', isFeatured: true, isTrending: true, isActive: true,
    rating: { average: 4.9, count: 567 }, saves: 1240, views: 5800, clicks: 320,
  },
  {
    _id: 'p3', title: 'Ceramic Mug with Speckled Glaze — Blush Pink',
    slug: 'ceramic-mug-speckled-blush',
    description: 'Start your mornings right with this beautifully handcrafted ceramic mug. The speckled blush pink glaze makes every cup of coffee feel extra special.',
    price: { original: 24.00, discounted: null, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600', alt: 'Mug', isPrimary: true }],
    category: { _id: '3', name: 'Kitchen', slug: 'kitchen' },
    tags: ['mug', 'ceramics', 'gift', 'pink'],
    amazonAffiliateUrl: '#', isFeatured: false, isTrending: true, isActive: true,
    rating: { average: 4.7, count: 189 }, saves: 643, views: 2100, clicks: 98,
  },
  {
    _id: 'p4', title: 'Aesthetic Desk Organiser — Rattan Style',
    slug: 'aesthetic-desk-organiser-rattan',
    description: 'Keep your desk tidy with this gorgeous rattan-style organiser. Fits pencils, pens, scissors and more. Perfect for home office or study.',
    price: { original: 45.00, discounted: 33.99, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600', alt: 'Organiser', isPrimary: true }],
    category: { _id: '8', name: 'Stationery', slug: 'stationery' },
    tags: ['desk', 'organiser', 'rattan', 'office'],
    amazonAffiliateUrl: '#', isFeatured: true, isTrending: false, isActive: true,
    rating: { average: 4.5, count: 112 }, saves: 421, views: 1800, clicks: 76,
  },
  {
    _id: 'p5', title: 'Rose Gold LED Mirror with Lights',
    slug: 'rose-gold-led-mirror',
    description: 'Illuminate your beauty routine with this Hollywood-style LED mirror. Features adjustable brightness and a sleek rose gold frame that adds a touch of glamour.',
    price: { original: 120.00, discounted: 89.95, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1596523836907-cf3ab2d94c67?w=600', alt: 'Mirror', isPrimary: true }],
    category: { _id: '2', name: 'Beauty', slug: 'beauty' },
    tags: ['mirror', 'beauty', 'led', 'rose gold'],
    amazonAffiliateUrl: '#', isFeatured: false, isTrending: true, isActive: true,
    rating: { average: 4.6, count: 389 }, saves: 987, views: 4200, clicks: 234,
  },
  {
    _id: 'p6', title: 'Boho Macramé Wall Hanging',
    slug: 'boho-macrame-wall-hanging',
    description: 'Add bohemian charm to any room with this hand-knotted macramé wall hanging. Made from natural cotton rope on a driftwood branch.',
    price: { original: 55.00, discounted: 42.00, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600', alt: 'Macrame', isPrimary: true }],
    category: { _id: '1', name: 'Home Decor', slug: 'home-decor' },
    tags: ['macrame', 'boho', 'wall decor', 'handmade'],
    amazonAffiliateUrl: '#', isFeatured: false, isTrending: true, isActive: true,
    rating: { average: 4.4, count: 78 }, saves: 356, views: 1400, clicks: 52,
  },
  {
    _id: 'p7', title: 'Pothos Plant with Terracotta Pot',
    slug: 'pothos-plant-terracotta-pot',
    description: 'Bring life to your home with this easy-care pothos plant. Comes in a charming terracotta pot — perfect for beginners and plant lovers alike.',
    price: { original: 32.00, discounted: null, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600', alt: 'Plant', isPrimary: true }],
    category: { _id: '5', name: 'Plants', slug: 'plants' },
    tags: ['plant', 'terracotta', 'indoor', 'green'],
    amazonAffiliateUrl: '#', isFeatured: false, isTrending: false, isActive: true,
    rating: { average: 4.9, count: 445 }, saves: 1120, views: 3900, clicks: 187,
  },
  {
    _id: 'p8', title: 'Dainty Pearl Drop Earrings',
    slug: 'dainty-pearl-drop-earrings',
    description: 'Elevate any outfit with these elegant freshwater pearl drop earrings. Hypoallergenic sterling silver hooks. Perfect for everyday wear or special occasions.',
    price: { original: 28.00, discounted: 21.99, currency: 'USD' },
    images: [{ url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600', alt: 'Earrings', isPrimary: true }],
    category: { _id: '7', name: 'Jewellery', slug: 'jewellery' },
    tags: ['earrings', 'pearl', 'jewellery', 'gift'],
    amazonAffiliateUrl: '#', isFeatured: true, isTrending: false, isActive: true,
    rating: { average: 4.7, count: 203 }, saves: 678, views: 2600, clicks: 112,
  },
];

const mockBoards = [
  {
    _id: 'b1', name: 'Cozy Bedroom Aesthetic', description: 'All the things to make your bedroom a peaceful sanctuary',
    coverImage: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600',
    products: mockProducts.slice(0,3), isPrivate: false,
    user: { name: 'Emma Rose', avatar: 'https://i.pravatar.cc/40?img=47' },
    createdAt: new Date('2024-11-01'),
  },
  {
    _id: 'b2', name: 'Plant Mama Vibes', description: 'Everything for the plant lover in your life',
    coverImage: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600',
    products: mockProducts.slice(5,7), isPrivate: false,
    user: { name: 'Sofia Green', avatar: 'https://i.pravatar.cc/40?img=48' },
    createdAt: new Date('2024-12-15'),
  },
  {
    _id: 'b3', name: 'Gift Ideas Under $30', description: 'Thoughtful gifts that won\'t break the bank',
    coverImage: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600',
    products: mockProducts.slice(1,4), isPrivate: false,
    user: { name: 'Lily Chen', avatar: 'https://i.pravatar.cc/40?img=49' },
    createdAt: new Date('2025-01-05'),
  },
  {
    _id: 'b4', name: 'Morning Routine Must-Haves', description: 'Start your day right with these essentials',
    coverImage: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600',
    products: mockProducts.slice(2,5), isPrivate: false,
    user: { name: 'Ava Parker', avatar: 'https://i.pravatar.cc/40?img=50' },
    createdAt: new Date('2025-02-10'),
  },
];

const mockUser = {
  _id: 'u1', name: 'Emma Rose', email: 'emma@example.com',
  avatar: 'https://i.pravatar.cc/150?img=47',
  bio: 'Lover of all things cozy ✨ | Home decor enthusiast',
  website: 'https://emmascozycorner.com', location: 'Brooklyn, NY',
  role: 'admin', savedProducts: mockProducts.map(p => p._id),
  boards: mockBoards.map(b => b._id),
};

const locals = {
  user: mockUser,
  success_msg: [],
  error_msg: [],
  appName: 'MyCozyCart',
};

// ===== HOME =====
app.get('/', (req, res) => {
  res.render('pages/home', {
    ...locals,
    title: 'MyCozyCart - Discover Your Perfect Products',
    featured: mockProducts.filter(p => p.isFeatured),
    trending: mockProducts.filter(p => p.isTrending),
    newArrivals: mockProducts,
    categories: mockCategories,
    messages: { error: [], success: [] },
  });
});

// ===== PRODUCTS =====
app.get('/products', (req, res) => {
  res.render('pages/products/index', {
    ...locals,
    title: 'Shop All Products - MyCozyCart',
    products: mockProducts,
    categories: mockCategories,
    currentPage: 1, totalPages: 1, total: mockProducts.length,
    query: req.query,
    messages: { error: [], success: [] },
  });
});

app.get('/products/search', (req, res) => {
  const q = req.query.q || '';
  const results = q ? mockProducts.filter(p =>
    p.title.toLowerCase().includes(q.toLowerCase()) ||
    (p.tags || []).some(t => t.toLowerCase().includes(q.toLowerCase()))
  ) : mockProducts;
  res.render('pages/search', {
    ...locals,
    title: `Search: "${q}" - MyCozyCart`,
    products: results, query: q,
    messages: { error: [], success: [] },
  });
});

app.get('/products/:slug', (req, res) => {
  const product = mockProducts.find(p => p.slug === req.params.slug) || mockProducts[0];
  res.render('pages/products/detail', {
    ...locals,
    title: `${product.title} - MyCozyCart`,
    product, related: mockProducts.filter(p => p._id !== product._id).slice(0, 4),
    userBoards: mockBoards, isSaved: true,
    messages: { error: [], success: [] },
  });
});

// ===== BOARDS =====
app.get('/boards', (req, res) => {
  res.render('pages/boards/index', {
    ...locals,
    title: 'Discover Boards - MyCozyCart',
    boards: mockBoards,
    messages: { error: [], success: [] },
  });
});

app.get('/boards/:id', (req, res) => {
  const board = mockBoards.find(b => b._id === req.params.id) || mockBoards[0];
  const fullBoard = {
    ...board,
    products: board.products.map(p => ({ product: p, note: '' })),
  };
  res.render('pages/boards/detail', {
    ...locals,
    title: `${board.name} - MyCozyCart`,
    board: fullBoard,
    messages: { error: [], success: [] },
  });
});

// ===== AUTH =====
app.get('/auth/login', (req, res) => {
  res.render('pages/auth/login', {
    ...locals, user: null,
    title: 'Login - MyCozyCart',
    messages: { error: [], success: [] },
  });
});

app.get('/auth/register', (req, res) => {
  res.render('pages/auth/register', {
    ...locals, user: null,
    title: 'Create Account - MyCozyCart',
    messages: { error: [], success: [] },
  });
});

app.get('/auth/otp', (req, res) => {
  res.render('pages/auth/otp', {
    ...locals, user: null,
    title: 'Phone Sign In - MyCozyCart',
    messages: { error: [], success: [] },
  });
});

// ===== USER =====
app.get('/profile', (req, res) => {
  res.render('pages/user/profile', {
    ...locals,
    title: `${mockUser.name} - Profile`,
    profileUser: { ...mockUser, savedProducts: mockProducts },
    boards: mockBoards,
    messages: { error: [], success: [] },
  });
});

app.get('/profile/edit', (req, res) => {
  res.render('pages/user/edit-profile', {
    ...locals,
    title: 'Edit Profile - MyCozyCart',
    messages: { error: [], success: [] },
  });
});

app.get('/saved', (req, res) => {
  res.render('pages/user/saved', {
    ...locals,
    title: 'Saved Products - MyCozyCart',
    savedProducts: mockProducts,
    messages: { error: [], success: [] },
  });
});

// ===== ADMIN =====
app.get('/admin', (req, res) => {
  res.render('pages/admin/dashboard', {
    ...locals,
    title: 'Admin Dashboard - MyCozyCart',
    totalProducts: mockProducts.length,
    totalUsers: 142,
    totalCategories: mockCategories.length,
    recentProducts: mockProducts,
    topProducts: [...mockProducts].sort((a,b) => b.clicks - a.clicks).slice(0,5),
    mostSaved: [...mockProducts].sort((a,b) => b.saves - a.saves).slice(0,5),
    messages: { error: [], success: [] },
  });
});

app.get('/admin/products', (req, res) => {
  res.render('pages/admin/products', {
    ...locals,
    title: 'Manage Products - Admin',
    products: mockProducts,
    categories: mockCategories,
    currentPage: 1, totalPages: 1,
    messages: { error: [], success: [] },
  });
});

app.get('/admin/products/new', (req, res) => {
  res.render('pages/admin/product-form', {
    ...locals,
    title: 'Add Product - Admin',
    product: null,
    categories: mockCategories,
    messages: { error: [], success: [] },
  });
});

app.get('/admin/products/:id/edit', (req, res) => {
  const product = mockProducts.find(p => p._id === req.params.id) || mockProducts[0];
  res.render('pages/admin/product-form', {
    ...locals,
    title: 'Edit Product - Admin',
    product,
    categories: mockCategories,
    messages: { error: [], success: [] },
  });
});

app.get('/admin/categories', (req, res) => {
  res.render('pages/admin/categories', {
    ...locals,
    title: 'Manage Categories - Admin',
    categories: mockCategories,
    messages: { error: [], success: [] },
  });
});

app.get('/admin/users', (req, res) => {
  const mockUsers = Array.from({length: 8}, (_, i) => ({
    _id: `u${i+1}`, name: ['Emma Rose','Lily Chen','Sofia Green','Ava Parker','Mia Johnson','Chloe Davis','Zoe Wilson','Isla Brown'][i],
    email: [`emma${i}@example.com`], avatar: `https://i.pravatar.cc/40?img=${47+i}`,
    role: i === 0 ? 'admin' : 'user', savedProducts: Array(Math.floor(Math.random()*20)).fill(0),
    createdAt: new Date(2024, i, 1), googleId: i % 3 === 0 ? 'g123' : null,
  }));
  res.render('pages/admin/users', {
    ...locals,
    title: 'Manage Users - Admin',
    users: mockUsers,
    messages: { error: [], success: [] },
  });
});

// ===== CATEGORIES =====
app.get('/categories/:slug', (req, res) => {
  const category = mockCategories.find(c => c.slug === req.params.slug) || mockCategories[0];
  const products = mockProducts.filter(p => p.category.slug === req.params.slug || true).slice(0,6);
  res.render('pages/products/index', {
    ...locals,
    title: `${category.name} - MyCozyCart`,
    products, categories: mockCategories, currentCategory: category,
    currentPage: 1, totalPages: 1, total: products.length,
    query: req.query,
    messages: { error: [], success: [] },
  });
});

// ===== 404 =====
app.use((req, res) => {
  res.status(404).render('pages/404', { ...locals, title: 'Page Not Found', user: mockUser });
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Preview server running on http://localhost:${PORT}`);
});
