const express = require('express');
const router = express.Router();
const boardController = require('../controllers/boardController');
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/', boardController.getBoards);
router.get('/:id', boardController.getBoard);
router.post('/', ensureAuthenticated, boardController.createBoard);
router.post('/:id/pin', ensureAuthenticated, boardController.pinToBoard);
router.delete('/:id/pin/:productId', ensureAuthenticated, boardController.unpinFromBoard);
router.delete('/:id', ensureAuthenticated, boardController.deleteBoard);

module.exports = router;
