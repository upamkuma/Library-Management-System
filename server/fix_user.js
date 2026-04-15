require('dotenv').config();
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({ name: String, email: String });
const bookSchema = new mongoose.Schema({ title: String, availableCopies: Number });
const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  status: String,
  issueDate: Date,
  dueDate: Date
});

const User = mongoose.model('User', userSchema);
const Book = mongoose.model('Book', bookSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library')
  .then(async () => {
    const user = await User.findOne({ email: 'upamkumar096@gmail.com' });
    const book = await Book.findOne({ title: '1984' });
    
    if (user && book) {
      const existing = await Transaction.findOne({ userId: user._id, bookId: book._id, status: 'issued' });
      if (!existing) {
        await Transaction.create({
          userId: user._id,
          bookId: book._id,
          status: 'issued',
          issueDate: new Date(),
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        });
        book.availableCopies -= 1;
        await book.save();
        console.log('Book 1984 issued to upamkumar096@gmail.com');
      }
    }
    process.exit(0);
  });
