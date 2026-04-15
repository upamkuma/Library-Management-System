const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');

// @desc   Issue a book
// @route  POST /api/transactions/issue
// @access Private (User)
const issueBook = async (req, res, next) => {
  try {
    const { bookId, dueDate } = req.body;
    const userId = req.user._id;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No copies available. Please try again later.',
      });
    }

    // Check if user already has this book issued
    const existingIssue = await Transaction.findOne({
      userId,
      bookId,
      status: 'issued',
    });
    if (existingIssue) {
      return res.status(400).json({
        success: false,
        message: 'You have already issued this book.',
      });
    }

    // Default due date: 7 days from now
    const due = dueDate ? new Date(dueDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const transaction = await Transaction.create({
      userId,
      bookId,
      dueDate: due,
      issueDate: new Date(),
      status: 'issued',
    });

    // Decrement available copies
    book.availableCopies -= 1;
    await book.save();

    await transaction.populate(['userId', 'bookId']);

    res.status(201).json({
      success: true,
      message: `"${book.title}" issued successfully. Due date: ${due.toDateString()}`,
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Return a book
// @route  POST /api/transactions/return/:id
// @access Private (User)
const returnBook = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate('bookId');

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    // Ensure user can only return their own books (admin can return any)
    if (
      transaction.userId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to return this book' });
    }

    if (transaction.status === 'returned') {
      return res.status(400).json({ success: false, message: 'Book already returned' });
    }

    transaction.returnDate = new Date();
    transaction.status = 'returned';
    transaction.fineAmount = transaction.calculateFine();
    await transaction.save();

    // Increment available copies
    await Book.findByIdAndUpdate(transaction.bookId._id, {
      $inc: { availableCopies: 1 },
    });

    res.status(200).json({
      success: true,
      message: transaction.fineAmount > 0
        ? `Book returned successfully. Fine incurred: ₹${transaction.fineAmount}`
        : 'Book returned successfully. No fine.',
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get all transactions (Admin)
// @route  GET /api/transactions
// @access Private/Admin
const getAllTransactions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Transaction.countDocuments(query);

    const transactions = await Transaction.find(query)
      .populate('userId', 'name email')
      .populate('bookId', 'title author ISBN coverImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get current user's transactions
// @route  GET /api/transactions/my
// @access Private (User)
const getMyTransactions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { userId: req.user._id };
    if (status) query.status = status;

    const transactions = await Transaction.find(query)
      .populate('bookId', 'title author ISBN coverImage genre')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    next(error);
  }
};

// @desc   Get dashboard statistics (Admin)
// @route  GET /api/transactions/stats
// @access Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const totalBooks = await Book.countDocuments();
    const totalIssuedTransactions = await Transaction.countDocuments({ status: 'issued' });
    const totalReturnedTransactions = await Transaction.countDocuments({ status: 'returned' });
    const availableBooks = await Book.aggregate([
      { $group: { _id: null, total: { $sum: '$availableCopies' } } },
    ]);
    const totalFines = await Transaction.aggregate([
      { $group: { _id: null, total: { $sum: '$fineAmount' } } },
    ]);

    // Calculate total fine for user if not admin
    let userStats = {};
    if (req.user.role !== 'admin') {
      const myIssued = await Transaction.countDocuments({ userId: req.user._id, status: 'issued' });
      const myReturned = await Transaction.find({ userId: req.user._id, status: 'returned' });
      const myFines = myReturned.reduce((acc, curr) => acc + (curr.fineAmount || 0), 0);
      userStats = { myIssued, myFines };
    }

    const recentTransactions = await Transaction.find()
      .populate('userId', 'name email')
      .populate('bookId', 'title author coverImage')
      .sort({ createdAt: -1 })
      .limit(5);

    const totalUsers = await User.countDocuments({ role: 'user' });

    const overdueCount = await Transaction.countDocuments({
      status: 'issued',
      dueDate: { $lt: new Date() }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalBooks,
        totalIssuedTransactions,
        totalReturnedTransactions,
        availableCopies: availableBooks[0]?.total || 0,
        totalFinesCollected: totalFines[0]?.total || 0,
        totalUsers,
        overdueCount,
        ...userStats
      },
      recentTransactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get analytics data (Admin)
// @route  GET /api/transactions/analytics
// @access Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    // 1. Books issued per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyIssues = await Transaction.aggregate([
      { $match: { issueDate: { $gte: sevenDaysAgo }, status: 'issued' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$issueDate' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 2. Most popular books (top 5 by issue count)
    const popularBooks = await Transaction.aggregate([
      {
        $group: {
          _id: '$bookId',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'bookInfo',
        },
      },
      { $unwind: '$bookInfo' },
      {
        $project: {
          title: '$bookInfo.title',
          count: 1,
        },
      },
    ]);

    res.status(200).json({ success: true, dailyIssues, popularBooks });
  } catch (error) {
    next(error);
  }
};

// @desc   Export transactions to CSV
// @route  GET /api/transactions/export
// @access Private/Admin
const exportTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find()
      .populate('userId', 'name email')
      .populate('bookId', 'title ISBN')
      .sort({ issueDate: -1 });

    const fields = [
      { label: 'User Name', value: 'userId.name' },
      { label: 'User Email', value: 'userId.email' },
      { label: 'Book Title', value: 'bookId.title' },
      { label: 'ISBN', value: 'bookId.ISBN' },
      { label: 'Issue Date', value: (row) => new Date(row.issueDate).toLocaleDateString() },
      { label: 'Due Date', value: (row) => new Date(row.dueDate).toLocaleDateString() },
      { label: 'Return Date', value: (row) => row.returnDate ? new Date(row.returnDate).toLocaleDateString() : 'N/A' },
      { label: 'Status', value: 'status' },
      { label: 'Fine Amount', value: 'fineAmount' },
    ];

    const { Parser } = require('json2csv');
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(transactions);

    res.header('Content-Type', 'text/csv');
    res.attachment('transactions.csv');
    return res.send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = { issueBook, returnBook, getAllTransactions, getMyTransactions, getDashboardStats, getAnalytics, exportTransactions };
