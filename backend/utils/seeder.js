const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const connectDB = require('../config/db');

dotenv.config();

const sampleUsers = [
  {
    name: 'Sarah Jenkins',
    username: 'sarah.j',
    email: 'sarah@example.com',
    password: 'password123',
    profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    bio: 'Photographer & Travel Enthusiast 📷 | Exploring the world one city at a time ✈️'
  },
  {
    name: 'Alex Rivera',
    username: 'alex_codes',
    email: 'alex@example.com',
    password: 'password123',
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    bio: 'Full Stack Engineer & Tech Writer 💻 | Coffee drinker ☕ | Building cool things'
  },
  {
    name: 'Elena Rostova',
    username: 'elena_art',
    email: 'elena@example.com',
    password: 'password123',
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    bio: 'Digital Creator & Visual Designer 🎨 | Minimalist aesthetics & architecture'
  },
  {
    name: 'Marcus Chen',
    username: 'marcus_fit',
    email: 'marcus@example.com',
    password: 'password123',
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    bio: 'Fitness Coach & Nutritionist 🏋️‍♂️ | Helping you reach your peak performance'
  }
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Comment.deleteMany({});
    await Post.deleteMany({});
    await User.deleteMany({});

    console.log('Seeding users...');
    const createdUsers = [];
    for (const u of sampleUsers) {
      const user = await User.create(u);
      createdUsers.push(user);
    }

    // Set up mutual follows
    // Alex follows Sarah & Elena
    createdUsers[1].following.push(createdUsers[0]._id, createdUsers[2]._id);
    await createdUsers[1].save();

    // Sarah has Alex as follower
    createdUsers[0].followers.push(createdUsers[1]._id);
    await createdUsers[0].save();

    // Elena has Alex as follower
    createdUsers[2].followers.push(createdUsers[1]._id);
    await createdUsers[2].save();

    console.log('Seeding posts...');
    const postsData = [
      {
        user: createdUsers[0]._id, // Sarah
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        caption: 'Golden hour at Yosemite Valley. Nature never ceases to amaze me! 🌄🌲 #nature #travel #yosemite',
        likes: [createdUsers[1]._id, createdUsers[2]._id]
      },
      {
        user: createdUsers[1]._id, // Alex
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
        caption: 'Late night coding session debugging distributed systems. Nothing beats the flow state. 💻⚡',
        likes: [createdUsers[0]._id]
      },
      {
        user: createdUsers[2]._id, // Elena
        image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
        caption: 'Geometry and reflections in modern urban architecture. Tokyo mornings 🏙️✨',
        likes: [createdUsers[0]._id, createdUsers[1]._id, createdUsers[3]._id]
      },
      {
        user: createdUsers[3]._id, // Marcus
        image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80',
        caption: 'Consistency over intensity. Show up every day and the results will speak for themselves 💪🔥',
        likes: [createdUsers[1]._id]
      }
    ];

    const createdPosts = await Post.insertMany(postsData);

    console.log('Seeding comments...');
    await Comment.create([
      {
        post: createdPosts[0]._id,
        user: createdUsers[1]._id,
        text: 'Incredible shot! What lens did you shoot this with?'
      },
      {
        post: createdPosts[0]._id,
        user: createdUsers[2]._id,
        text: 'The lighting here is purely magical! ✨'
      },
      {
        post: createdPosts[1]._id,
        user: createdUsers[0]._id,
        text: 'Keep crushing it Alex! Don’t forget to hydrate ☕'
      },
      {
        post: createdPosts[2]._id,
        user: createdUsers[3]._id,
        text: 'Stunning perspective!'
      }
    ]);

    console.log('Database successfully seeded!');
    console.log('Demo Credentials:');
    console.log('Email: alex@example.com | Password: password123');
    console.log('Email: sarah@example.com | Password: password123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();

