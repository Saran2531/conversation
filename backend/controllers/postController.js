const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    let imageUrl = '';

    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      imageUrl = req.body.image;
    }

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an image for the post (file upload or image URL)'
      });
    }

    const caption = req.body.caption || '';

    const newPost = await Post.create({
      user: req.user._id,
      image: imageUrl,
      caption: caption.trim(),
      likes: []
    });

    const populatedPost = await Post.findById(newPost._id)
      .populate('user', 'name username profileImage');

    return res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: populatedPost
    });
  } catch (error) {
    console.error('[Create Post Error]:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all posts for home feed
// @route   GET /api/posts
// @access  Private
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name username profileImage')
      .populate('likes', 'name username profileImage');

    // Get current user's saved post IDs for bookmark state
    const currentUser = await User.findById(req.user._id).select('savedPosts');
    const savedPostIds = (currentUser?.savedPosts || []).map(id => id.toString());

    // Fetch comments for each post
    const postIds = posts.map(p => p._id);
    const comments = await Comment.find({ post: { $in: postIds } })
      .sort({ createdAt: 1 })
      .populate('user', 'name username profileImage');

    const commentsByPost = {};
    comments.forEach(comment => {
      const pid = comment.post.toString();
      if (!commentsByPost[pid]) {
        commentsByPost[pid] = [];
      }
      commentsByPost[pid].push(comment);
    });

    const formattedPosts = posts.map(post => {
      const postComments = commentsByPost[post._id.toString()] || [];
      const isLiked = post.likes.some(
        likeUser => likeUser._id.toString() === req.user._id.toString()
      );
      const isSaved = savedPostIds.includes(post._id.toString());

      return {
        _id: post._id,
        user: post.user,
        image: post.image,
        caption: post.caption,
        likes: post.likes,
        likesCount: post.likes.length,
        isLiked,
        isSaved,
        comments: postComments,
        commentsCount: postComments.length,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt
      };
    });

    return res.status(200).json({
      success: true,
      count: formattedPosts.length,
      posts: formattedPosts
    });
  } catch (error) {
    console.error('[Get Posts Error]:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Private
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'name username profileImage')
      .populate('likes', 'name username profileImage');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const currentUser = await User.findById(req.user._id).select('savedPosts');
    const isSaved = (currentUser?.savedPosts || []).some(
      id => id.toString() === post._id.toString()
    );

    const comments = await Comment.find({ post: post._id })
      .sort({ createdAt: 1 })
      .populate('user', 'name username profileImage');

    const isLiked = post.likes.some(
      likeUser => likeUser._id.toString() === req.user._id.toString()
    );

    return res.status(200).json({
      success: true,
      post: {
        _id: post._id,
        user: post.user,
        image: post.image,
        caption: post.caption,
        likes: post.likes,
        likesCount: post.likes.length,
        isLiked,
        isSaved,
        comments,
        commentsCount: comments.length,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private (Owner only)
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only edit your own posts'
      });
    }

    if (req.body.caption !== undefined) {
      post.caption = req.body.caption.trim();
    }

    const updatedPost = await post.save();
    const populated = await Post.findById(updatedPost._id)
      .populate('user', 'name username profileImage');

    return res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      post: populated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Owner only)
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only delete your own posts'
      });
    }

    await Comment.deleteMany({ post: post._id });
    await Post.findByIdAndDelete(post._id);

    // Also remove from any user's savedPosts
    await User.updateMany(
      { savedPosts: post._id },
      { $pull: { savedPosts: post._id } }
    );

    return res.status(200).json({
      success: true,
      message: 'Post and associated comments deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Like / Unlike a post
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const userId = req.user._id;
    const isAlreadyLiked = post.likes.some(
      id => id.toString() === userId.toString()
    );

    let updatedPost;
    let isLikedNow = false;

    if (isAlreadyLiked) {
      updatedPost = await Post.findByIdAndUpdate(
        post._id,
        { $pull: { likes: userId } },
        { new: true }
      );
      isLikedNow = false;
    } else {
      updatedPost = await Post.findByIdAndUpdate(
        post._id,
        { $addToSet: { likes: userId } },
        { new: true }
      );
      isLikedNow = true;
    }

    return res.status(200).json({
      success: true,
      message: isLikedNow ? 'Post liked' : 'Post unliked',
      isLiked: isLikedNow,
      likesCount: updatedPost.likes.length
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bookmark / Save / Unsave a post
// @route   POST /api/posts/:id/save
// @access  Private
const toggleSavePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const user = await User.findById(userId);
    const isAlreadySaved = user.savedPosts.some(
      id => id.toString() === postId.toString()
    );

    let isSavedNow = false;
    if (isAlreadySaved) {
      await User.findByIdAndUpdate(userId, {
        $pull: { savedPosts: postId }
      });
      isSavedNow = false;
    } else {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { savedPosts: postId }
      });
      isSavedNow = true;
    }

    return res.status(200).json({
      success: true,
      message: isSavedNow ? 'Post saved to bookmarks' : 'Post removed from bookmarks',
      isSaved: isSavedNow
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all saved posts of logged in user
// @route   GET /api/posts/saved
// @access  Private
const getSavedPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'savedPosts',
        populate: {
          path: 'user',
          select: 'name username profileImage'
        }
      });

    return res.status(200).json({
      success: true,
      posts: user.savedPosts || []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  toggleSavePost,
  getSavedPosts
};
