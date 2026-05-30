/**
 * controllers/postController.js - Blog Post CRUD Logic
 */

const Post = require('../models/Post');
const Comment = require('../models/Comment');

/**
 * GET /api/posts
 * Get all blog posts (paginated, newest first)
 */
const getAllPosts = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find()
        .populate('author', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments()
    ]);

    res.json({
      posts,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch posts.' });
  }
};

/**
 * GET /api/posts/:id
 * Get a single post by ID
 */
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name email');

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    res.json({ post });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Post not found.' });
    }
    res.status(500).json({ message: 'Failed to fetch post.' });
  }
};

/**
 * POST /api/posts
 * Create a new blog post (protected)
 */
const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const post = await Post.create({
      title,
      content,
      author: req.user._id
    });

    // Populate author before returning
    await post.populate('author', 'name email');

    res.status(201).json({
      message: 'Post created successfully!',
      post
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages[0] });
    }
    res.status(500).json({ message: 'Failed to create post.' });
  }
};

/**
 * PUT /api/posts/:id
 * Update a post (only by the author)
 */
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    // Authorization check: only the author can edit
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own posts.' });
    }

    const { title, content } = req.body;
    if (title)   post.title   = title;
    if (content) post.content = content;

    await post.save();
    await post.populate('author', 'name email');

    res.json({
      message: 'Post updated successfully!',
      post
    });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages[0] });
    }
    res.status(500).json({ message: 'Failed to update post.' });
  }
};

/**
 * DELETE /api/posts/:id
 * Delete a post and all its comments (only by the author)
 */
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    // Delete all comments belonging to this post
    await Comment.deleteMany({ postId: post._id });
    await post.deleteOne();

    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Post not found.' });
    }
    res.status(500).json({ message: 'Failed to delete post.' });
  }
};

module.exports = { getAllPosts, getPostById, createPost, updatePost, deletePost };
