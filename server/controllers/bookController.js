const Book = require('../models/Book');
const Transaction = require('../models/Transaction');

// @desc   Get all books with search and pagination
// @route  GET /api/books
// @access Public
const getBooks = async (req, res, next) => {
  try {
    const { search, genre, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { genre: { $regex: search, $options: 'i' } },
      ];
    }

    if (genre) {
      query.genre = { $regex: genre, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: books.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      books,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get single book by ID
// @route  GET /api/books/:id
// @access Public
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, book });
  } catch (error) {
    next(error);
  }
};

// @desc   Create a new book
// @route  POST /api/books
// @access Private/Admin
const createBook = async (req, res, next) => {
  try {
    const { title, author, genre, ISBN, availableCopies, totalCopies, description } = req.body;

    const existingBook = await Book.findOne({ ISBN });
    if (existingBook) {
      return res.status(400).json({ success: false, message: 'Book with this ISBN already exists' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;

    const book = await Book.create({
      title,
      author,
      genre,
      ISBN,
      availableCopies: Number(availableCopies),
      totalCopies: Number(totalCopies),
      description,
      coverImage,
    });

    res.status(201).json({ success: true, message: 'Book added successfully', book });
  } catch (error) {
    next(error);
  }
};

// @desc   Update a book
// @route  PUT /api/books/:id
// @access Private/Admin
const updateBook = async (req, res, next) => {
  try {
    const { title, author, genre, ISBN, availableCopies, totalCopies, description } = req.body;

    let book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    // Check ISBN uniqueness (excluding current book)
    if (ISBN && ISBN !== book.ISBN) {
      const duplicate = await Book.findOne({ ISBN });
      if (duplicate) {
        return res.status(400).json({ success: false, message: 'ISBN already in use by another book' });
      }
    }

    const updateData = {
      ...(title && { title }),
      ...(author && { author }),
      ...(genre && { genre }),
      ...(ISBN && { ISBN }),
      ...(availableCopies !== undefined && { availableCopies: Number(availableCopies) }),
      ...(totalCopies !== undefined && { totalCopies: Number(totalCopies) }),
      ...(description !== undefined && { description }),
    };

    if (req.file) {
      updateData.coverImage = `/uploads/${req.file.filename}`;
    }

    book = await Book.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: 'Book updated successfully', book });
  } catch (error) {
    next(error);
  }
};

// @desc   Delete a book
// @route  DELETE /api/books/:id
// @access Private/Admin
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    // Check if book has active transactions
    const activeTransaction = await Transaction.findOne({
      bookId: req.params.id,
      status: 'issued',
    });
    if (activeTransaction) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete book with active issues. Return all copies first.',
      });
    }

    await Book.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc   Get distinct genres
// @route  GET /api/books/genres
// @access Public
const getGenres = async (req, res, next) => {
  try {
    const genres = await Book.distinct('genre');
    res.status(200).json({ success: true, genres });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBooks, getBookById, createBook, updateBook, deleteBook, getGenres };
