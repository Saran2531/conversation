const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Message = require('../models/Message');

dotenv.config();

const seedMessages = async () => {
  try {
    await connectDB();
    const alex = await User.findOne({ email: 'alex@example.com' });
    const sarah = await User.findOne({ email: 'sarah@example.com' });

    if (alex && sarah) {
      const existing = await Message.findOne({ sender: sarah._id, recipient: alex._id });
      if (!existing) {
        await Message.create([
          {
            sender: sarah._id,
            recipient: alex._id,
            text: 'Hey Alex! Loved your latest post on distributed systems 💻✨',
            read: true,
            createdAt: new Date(Date.now() - 3600000)
          },
          {
            sender: alex._id,
            recipient: sarah._id,
            text: 'Thanks Sarah! Your Yosemite landscape photography is breathtaking 🌄',
            read: true,
            createdAt: new Date(Date.now() - 1800000)
          },
          {
            sender: sarah._id,
            recipient: alex._id,
            text: 'Are you planning to share more architecture notes this week?',
            read: false,
            createdAt: new Date(Date.now() - 600000)
          }
        ]);
        console.log('Sample conversation messages seeded!');
      }
    }
    process.exit(0);
  } catch (error) {
    console.error('Seed message error:', error);
    process.exit(1);
  }
};

seedMessages();

