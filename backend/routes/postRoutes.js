const express = require('express');
const router = express.Router();
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  toggleSavePost,
  getSavedPosts
} = require('../controllers/postController');
const {
  addComment,
  getComments,
  deleteComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Get saved posts (must be before /:id)
router.get('/saved', protect, getSavedPosts);

// Post CRUD
router.route('/')
  .get(protect, getPosts)
  .post(protect, upload.single('image'), createPost);

router.route('/:id')
  .get(protect, getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

// Like / Unlike
router.post('/:id/like', protect, likePost);

// Save / Bookmark
router.post('/:id/save', protect, toggleSavePost);

// Comments
router.route('/:id/comments')
  .get(protect, getComments)
  .post(protect, addComment);

router.delete('/:id/comments/:commentId', protect, deleteComment);

module.exports = router;
