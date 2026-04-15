require('dotenv').config();
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({ name: String, email: String });
const bookSchema = new mongoose.Schema({ title: String });
const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  status: String
});

const User = mongoose.model('User', userSchema);
const Book = mongoose.model('Book', bookSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library')
  .then(async () => {
    const users = await User.find({}, 'name email');
    const books = await Book.find({}, 'title');
    const transactions = await Transaction.find({}).populate('userId').populate('bookId');
    console.log('--- USERS ---');
    console.log(users);
    console.log('--- BOOKS ---');
    console.log(books);
    console.log('--- TRANSACTIONS ---');
    console.log(transactions);
    process.exit(0);
  });
