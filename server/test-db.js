const mongoose = require('mongoose');
const { Message } = require('./models');
require('dotenv').config({ path: './.env' });

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  const msgs = await Message.find().sort({ createdAt: -1 }).limit(5);
  console.log('Last 5 messages:', msgs.map(m => ({ message: m.message, status: m.status, direction: m.direction, createdAt: m.createdAt })));
  process.exit(0);
}
check();
