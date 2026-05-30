/**
 * models/Post.js - Blog Post Database Model
 */

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [150, 'Title cannot exceed 150 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    minlength: [10, 'Content must be at least 10 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Computed read time (minutes)
  readTime: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt automatically
});

// Calculate read time before saving (avg 200 words/min)
postSchema.pre('save', function(next) {
  const wordCount = this.content.split(/\s+/).length;
  this.readTime = Math.max(1, Math.ceil(wordCount / 200));
  next();
});

module.exports = mongoose.model('Post', postSchema);
