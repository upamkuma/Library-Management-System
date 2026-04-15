require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library')
  .then(async () => {
    const users = await User.find({}, 'name email');
    const transactions = await Transaction.find({}).populate('userId', 'name').populate('bookId', 'title');
    console.log('USERS:', JSON.stringify(users, null, 2));
    console.log('TRANSACTIONS:', JSON.stringify(transactions, null, 2));
    process.exit(0);
  });
