const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  getUserById,
  updateUserProfile,
  searchUsers,
  followUser,
  unfollowUser,
  getSuggestedUsers
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// User profile routes
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, upload.single('profileImage'), updateUserProfile);

// Search & Suggested users
router.get('/search', protect, searchUsers);
router.get('/suggested', protect, getSuggestedUsers);

// Specific user & Follow system
router.get('/:id', protect, getUserById);
router.post('/:id/follow', protect, followUser);
router.delete('/:id/follow', protect, unfollowUser);

module.exports = router;

