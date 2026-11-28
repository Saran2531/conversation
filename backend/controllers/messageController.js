const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Send a direct message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { recipientId, text } = req.body;
    const senderId = req.user._id;

    if (!recipientId || !text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Recipient and message content are required'
      });
    }

    if (recipientId.toString() === senderId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot message yourself'
      });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient user not found'
      });
    }

    const newMessage = await Message.create({
      sender: senderId,
      recipient: recipientId,
      text: text.trim()
    });

    const populated = await Message.findById(newMessage._id)
      .populate('sender', 'name username profileImage')
      .populate('recipient', 'name username profileImage');

    return res.status(201).json({
      success: true,
      message: populated
    });
  } catch (error) {
    console.error('[Send Message Error]:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get conversation messages between logged in user and another user
// @route   GET /api/messages/:userId
// @access  Private
const getMessagesWithUser = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const otherUserId = req.params.userId;

    const otherUser = await User.findById(otherUserId).select('name username profileImage bio');
    if (!otherUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Mark messages from otherUser to current user as read
    await Message.updateMany(
      { sender: otherUserId, recipient: currentUserId, read: false },
      { $set: { read: true } }
    );

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, recipient: otherUserId },
        { sender: otherUserId, recipient: currentUserId }
      ]
    })
      .sort({ createdAt: 1 })
      .populate('sender', 'name username profileImage')
      .populate('recipient', 'name username profileImage');

    return res.status(200).json({
      success: true,
      otherUser,
      messages
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get list of conversations for current user
// @route   GET /api/messages
// @access  Private
const getConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Find all messages involving current user
    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { recipient: currentUserId }]
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name username profileImage')
      .populate('recipient', 'name username profileImage');

    // Group by conversation partner
    const conversationsMap = new Map();

    for (const msg of messages) {
      const isSender = msg.sender._id.toString() === currentUserId.toString();
      const partner = isSender ? msg.recipient : msg.sender;
      const partnerId = partner._id.toString();

      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          partner: {
            _id: partner._id,
            name: partner.name,
            username: partner.username,
            profileImage: partner.profileImage
          },
          lastMessage: {
            _id: msg._id,
            text: msg.text,
            sender: msg.sender._id,
            createdAt: msg.createdAt,
            read: msg.read
          },
          unreadCount: (!isSender && !msg.read) ? 1 : 0
        });
      } else {
        if (!isSender && !msg.read) {
          const conv = conversationsMap.get(partnerId);
          conv.unreadCount += 1;
        }
      }
    }

    const conversations = Array.from(conversationsMap.values());

    return res.status(200).json({
      success: true,
      conversations
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  sendMessage,
  getMessagesWithUser,
  getConversations
};

