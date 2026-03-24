const User = require('../models/User');
const Board = require('../models/Board');
const Product = require('../models/Product');

// GET /profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('boards')
      .populate('savedProducts');

    const boards = await Board.find({ user: req.user._id })
      .populate('products.product', 'images title');

    res.render('pages/user/profile', {
      title: `${user.name} - Profile`,
      profileUser: user,
      boards,
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};

// GET /profile/edit
exports.getEditProfile = (req, res) => {
  res.render('pages/user/edit-profile', {
    title: 'Edit Profile - MyCozyCart',
    user: req.user,
    messages: { error: req.flash('error'), success: req.flash('success') },
  });
};

// POST /profile/edit
exports.postEditProfile = async (req, res) => {
  try {
    const { name, bio, website, location } = req.body;

    await User.findByIdAndUpdate(req.user._id, {
      name,
      bio,
      website,
      location,
    });

    req.flash('success', 'Profile updated successfully');
    res.redirect('/profile');
  } catch (error) {
    console.error('Edit profile error:', error);
    req.flash('error', 'Failed to update profile');
    res.redirect('/profile/edit');
  }
};

// GET /profile/saved
exports.getSavedProducts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedProducts',
      populate: { path: 'category' },
    });

    res.render('pages/user/saved', {
      title: 'Saved Products - MyCozyCart',
      savedProducts: user.savedProducts,
      user: req.user,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Saved products error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user });
  }
};

// GET /users/:id - Public profile
exports.getPublicProfile = async (req, res) => {
  try {
    const profileUser = await User.findById(req.params.id);
    if (!profileUser) {
      return res.status(404).render('pages/404', { title: 'User Not Found', user: req.user || null });
    }

    const boards = await Board.find({ user: profileUser._id, isPrivate: false })
      .populate('products.product', 'images title');

    res.render('pages/user/public-profile', {
      title: `${profileUser.name} - MyCozyCart`,
      profileUser,
      boards,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Public profile error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};
