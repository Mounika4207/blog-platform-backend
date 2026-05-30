/**
 * controllers/commentController.js - Comment Logic
 */

const Comment = require('../models/Comment');
const Post    = require('../models/Post');

/**
 * GET /api/comments/:postId
 * Get all comments for a specific post
 */
const getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.params;

    const comments = await Comment.find({ postId })
      .populate('userId', 'name email')
      .sort({ createdAt: 1 });  // Oldest first (chronological order)

    res.json({ comments });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }
    res.status(500).json({ message: 'Failed to fetch comments.' });
  }
};

/**
 * POST /api/comments/:postId
 * Add a comment to a post (protected)
 */
const addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { text }   = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ message: 'Comment text is required.' });
    }

    // Verify the post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const comment = await Comment.create({
      text: text.trim(),
      userId: req.user._id,
      postId
    });

    await comment.populate('userId', 'name email');

    res.status(201).json({
      message: 'Comment added successfully!',
      comment
    });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages[0] });
    }
    res.status(500).json({ message: 'Failed to add comment.' });
  }
};

/**
 * DELETE /api/comments/:id
 * Delete own comment (protected)
 */
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    // Only the comment author can delete it
    if (comment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Comment not found.' });
    }
    res.status(500).json({ message: 'Failed to delete comment.' });
  }
};

module.exports = { getCommentsByPost, addComment, deleteComment };
