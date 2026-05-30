/**
 * routes/commentRoutes.js - Comment Routes
 */

const express = require('express');
const router  = express.Router();
const { getCommentsByPost, addComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// GET  /api/comments/:postId  - Public: get all comments for a post
// POST /api/comments/:postId  - Protected: add comment to a post
router.route('/:postId')
  .get(getCommentsByPost)
  .post(protect, addComment);

// DELETE /api/comments/:id    - Protected: delete own comment
router.delete('/:id', protect, deleteComment);

module.exports = router;
