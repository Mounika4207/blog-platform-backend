/**
 * routes/postRoutes.js - Blog Post Routes
 */

const express = require('express');
const router  = express.Router();
const { getAllPosts, getPostById, createPost, updatePost, deletePost } = require('../controllers/postController');
const { protect } = require('../middleware/auth');

// GET  /api/posts          - Public: list all posts
// POST /api/posts          - Protected: create new post
router.route('/')
  .get(getAllPosts)
  .post(protect, createPost);

// GET    /api/posts/:id    - Public: get single post
// PUT    /api/posts/:id    - Protected: update post (author only)
// DELETE /api/posts/:id    - Protected: delete post (author only)
router.route('/:id')
  .get(getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

module.exports = router;
