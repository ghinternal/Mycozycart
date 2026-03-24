const Board = require('../models/Board');
const Product = require('../models/Product');
const User = require('../models/User');

// GET /boards - All public boards
exports.getBoards = async (req, res) => {
  try {
    const boards = await Board.find({ isPrivate: false })
      .populate('user', 'name avatar')
      .populate('products.product', 'images title')
      .sort('-createdAt')
      .limit(30);

    res.render('pages/boards/index', {
      title: 'Discover Boards - MyCozyCart',
      boards,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Boards error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};

// GET /boards/:id - Board detail
exports.getBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate('user', 'name avatar bio')
      .populate({ path: 'products.product', populate: { path: 'category' } });

    if (!board) {
      return res.status(404).render('pages/404', { title: 'Board Not Found', user: req.user || null });
    }

    if (board.isPrivate && (!req.user || req.user._id.toString() !== board.user._id.toString())) {
      return res.status(403).render('pages/error', {
        title: 'Private Board',
        message: 'This board is private',
        user: req.user || null,
      });
    }

    res.render('pages/boards/detail', {
      title: `${board.name} - MyCozyCart`,
      board,
      user: req.user || null,
      messages: { error: req.flash('error'), success: req.flash('success') },
    });
  } catch (error) {
    console.error('Board detail error:', error);
    res.render('pages/error', { title: 'Error', message: 'Something went wrong', user: req.user || null });
  }
};

// POST /boards - Create board
exports.createBoard = async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const board = await Board.create({
      name,
      description,
      isPrivate: isPrivate === 'on',
      user: req.user._id,
      slug,
    });

    await User.findByIdAndUpdate(req.user._id, { $push: { boards: board._id } });

    res.json({ success: true, board: { _id: board._id, name: board.name } });
  } catch (error) {
    console.error('Create board error:', error);
    res.status(500).json({ success: false, message: 'Failed to create board' });
  }
};

// POST /boards/:id/pin - Add product to board
exports.pinToBoard = async (req, res) => {
  try {
    const { productId, note } = req.body;

    const board = await Board.findOne({ _id: req.params.id, user: req.user._id });
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    const alreadyPinned = board.products.some(
      (p) => p.product.toString() === productId
    );

    if (alreadyPinned) {
      return res.json({ success: true, message: 'Already in board' });
    }

    board.products.push({ product: productId, note });
    await board.save();

    // Set cover image to first product
    if (board.products.length === 1) {
      const product = await Product.findById(productId);
      if (product && product.images.length > 0) {
        board.coverImage = product.images[0].url;
        await board.save();
      }
    }

    res.json({ success: true, message: 'Pinned to board!' });
  } catch (error) {
    console.error('Pin to board error:', error);
    res.status(500).json({ success: false, message: 'Failed to pin product' });
  }
};

// DELETE /boards/:id/pin/:productId
exports.unpinFromBoard = async (req, res) => {
  try {
    const board = await Board.findOne({ _id: req.params.id, user: req.user._id });
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    board.products = board.products.filter(
      (p) => p.product.toString() !== req.params.productId
    );
    await board.save();

    res.json({ success: true, message: 'Removed from board' });
  } catch (error) {
    console.error('Unpin error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove product' });
  }
};

// DELETE /boards/:id
exports.deleteBoard = async (req, res) => {
  try {
    const board = await Board.findOne({ _id: req.params.id, user: req.user._id });
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }

    await Board.deleteOne({ _id: board._id });
    await User.findByIdAndUpdate(req.user._id, { $pull: { boards: board._id } });

    res.json({ success: true, message: 'Board deleted' });
  } catch (error) {
    console.error('Delete board error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete board' });
  }
};
