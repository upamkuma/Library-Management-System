const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getGenres,
} = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Multer storage for book cover images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, `book_${Date.now()}${path.extname(file.originalname)}`);
  },
});
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/genres', getGenres);
router.get('/', getBooks);
router.get('/:id', getBookById);
router.post('/', protect, authorizeRoles('admin'), upload.single('coverImage'), createBook);
router.put('/:id', protect, authorizeRoles('admin'), upload.single('coverImage'), updateBook);
router.delete('/:id', protect, authorizeRoles('admin'), deleteBook);

module.exports = router;
