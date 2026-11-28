const User = require('../models/User');
const Post = require('../models/Post');

// @desc    Get logged in user's profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('followers', 'name username profileImage')
      .populate('following', 'name username profileImage')
      .populate({
        path: 'savedPosts',
        populate: { path: 'user', select: 'name username profileImage' }
      });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      user,
      postsCount: posts.length,
      posts
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'name username profileImage')
      .populate('following', 'name username profileImage');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isSelf = user._id.toString() === req.user._id.toString();

    // Get posts created by this user
    const posts = await Post.find({ user: user._id })
      .sort({ createdAt: -1 })
      .populate('user', 'name username profileImage');

    const isFollowing = user.followers.some(
      (follower) => follower._id.toString() === req.user._id.toString()
    );

    let savedPosts = [];
    if (isSelf) {
      const fullUser = await User.findById(req.user._id).populate({
        path: 'savedPosts',
        populate: { path: 'user', select: 'name username profileImage' }
      });
      savedPosts = fullUser.savedPosts || [];
    }

    return res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        website: user.website || '',
        gender: user.gender || 'Prefer not to say',
        followers: user.followers,
        following: user.following,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        savedPostsCount: user.savedPosts?.length || 0,
        createdAt: user.createdAt,
        isFollowing
      },
      postsCount: posts.length,
      posts,
      savedPosts: isSelf ? savedPosts : []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile (all Instagram-style fields)
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, username, bio, website, gender, profileImage } = req.body;

    // Username change validation
    if (username && username.toLowerCase().trim() !== user.username) {
      const cleanUsername = username.toLowerCase().trim();
      if (!/^[a-zA-Z0-9._]+$/.test(cleanUsername)) {
        return res.status(400).json({
          success: false,
          message: 'Username can only contain alphanumeric characters, underscores, and dots'
        });
      }
      if (cleanUsername.length < 3 || cleanUsername.length > 30) {
        return res.status(400).json({
          success: false,
          message: 'Username must be between 3 and 30 characters'
        });
      }
      const existingUser = await User.findOne({ username: cleanUsername });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'This username is already taken. Please choose another.'
        });
      }
      user.username = cleanUsername;
    }

    if (name) user.name = name.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (website !== undefined) user.website = website.trim();
    if (gender !== undefined) user.gender = gender;

    // If an image was uploaded via multer
    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    } else if (profileImage) {
      user.profileImage = profileImage;
    }

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
        bio: updatedUser.bio,
        website: updatedUser.website,
        gender: updatedUser.gender,
        followers: updatedUser.followers,
        following: updatedUser.following,
        createdAt: updatedUser.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Search users by name or username
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query.trim()) {
      return res.status(200).json({ success: true, users: [] });
    }

    const regex = new RegExp(query.trim(), 'i');

    const users = await User.find({
      $or: [{ username: regex }, { name: regex }]
    })
      .select('name username profileImage bio followers')
      .limit(20);

    const formattedUsers = users.map((u) => ({
      _id: u._id,
      name: u.name,
      username: u.username,
      profileImage: u.profileImage,
      bio: u.bio,
      followersCount: u.followers.length,
      isFollowing: u.followers.includes(req.user._id)
    }));

    return res.status(200).json({
      success: true,
      count: formattedUsers.length,
      users: formattedUsers
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Follow a user
// @route   POST /api/users/:id/follow
// @access  Private
const followUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId.toString() === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself'
      });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (targetUser.followers.includes(currentUserId)) {
      return res.status(400).json({
        success: false,
        message: 'You are already following this user'
      });
    }

    await User.findByIdAndUpdate(targetUserId, {
      $addToSet: { followers: currentUserId }
    });

    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { following: targetUserId }
    });

    const updatedTarget = await User.findById(targetUserId).select('followers following');

    return res.status(200).json({
      success: true,
      message: `You are now following @${targetUser.username}`,
      isFollowing: true,
      followersCount: updatedTarget.followers.length
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Unfollow a user
// @route   DELETE /api/users/:id/follow
// @access  Private
const unfollowUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId.toString() === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot unfollow yourself'
      });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await User.findByIdAndUpdate(targetUserId, {
      $pull: { followers: currentUserId }
    });

    await User.findByIdAndUpdate(currentUserId, {
      $pull: { following: targetUserId }
    });

    const updatedTarget = await User.findById(targetUserId).select('followers following');

    return res.status(200).json({
      success: true,
      message: `You unfollowed @${targetUser.username}`,
      isFollowing: false,
      followersCount: updatedTarget.followers.length
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get suggested users to follow
// @route   GET /api/users/suggested
// @access  Private
const getSuggestedUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const currentUser = await User.findById(currentUserId);

    const excludedIds = [currentUserId, ...currentUser.following];

    const suggested = await User.find({ _id: { $nin: excludedIds } })
      .select('name username profileImage bio followers')
      .limit(6);

    const formatted = suggested.map((u) => ({
      _id: u._id,
      name: u.name,
      username: u.username,
      profileImage: u.profileImage,
      bio: u.bio,
      followersCount: u.followers.length
    }));

    return res.status(200).json({
      success: true,
      users: formatted
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserProfile,
  getUserById,
  updateUserProfile,
  searchUsers,
  followUser,
  unfollowUser,
  getSuggestedUsers
};
