require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Book = require('./models/Book');
const Transaction = require('./models/Transaction');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library')
  .then(async () => {
    try {
      const user = await User.findOne({ email: { $regex: 'upam', $options: 'i' } }) || await User.findOne();
      const book = await Book.findOne({ title: "The Great Gatsby" });
      
      if (user && book) {
        const exist = await Transaction.findOne({ userId: user._id, bookId: book._id, status: 'issued' });
        if (!exist) {
          await Transaction.create({
            userId: user._id,
            bookId: book._id,
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            issueDate: new Date(),
            status: 'issued'
          });
          book.availableCopies -= 1;
          await book.save();
          console.log('Book issued successfully to ' + user.name);
        } else {
           console.log('Book already issued to ' + user.name);
        }
      } else {
         console.log('User or book not found');
      }
      process.exit(0);
    } catch(err) {
      console.error(err);
      process.exit(1);
    }
  });
