require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Book = require('./models/Book');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library')
  .then(() => console.log('MongoDB Connected for Seeding...'))
  .catch(err => console.error(err));

const seedData = async () => {
  try {
    // Clear existing
    // await User.deleteMany({});
    // await Book.deleteMany({});

    // Create Admin if not exists
    let admin = await User.findOne({ email: 'admin@library.com' });
    if (!admin) {
      await User.create({
        name: 'Library Admin',
        email: 'admin@library.com',
        password: 'password123',
        role: 'admin'
      });
      console.log('Admin user created: admin@library.com / password123');
    }

    // Insert Dummy Books
    const count = await Book.countDocuments();
    if (count === 0) {
      const books = [
        {
          title: "The Great Gatsby",
          author: "F. Scott Fitzgerald",
          ISBN: "9780743273565",
          publishedYear: 1925,
          genre: "Classic",
          totalCopies: 5,
          availableCopies: 5,
          description: "A story of the wealthy Jay Gatsby and his unrequited love for daisy."
        },
        {
          title: "To Kill a Mockingbird",
          author: "Harper Lee",
          ISBN: "9780060935467",
          publishedYear: 1960,
          genre: "Fiction",
          totalCopies: 3,
          availableCopies: 3,
          description: "A novel about racial injustice."
        },
        {
          title: "1984",
          author: "George Orwell",
          ISBN: "9780451524935",
          publishedYear: 1949,
          genre: "Dystopian",
          totalCopies: 10,
          availableCopies: 10,
          description: "A dystopian social science fiction novel and cautionary tale."
        }
      ];

      await Book.insertMany(books);
      console.log('Sample books added to database!');
    } else {
      console.log('Books already exist in database. Skipping book seed.');
    }

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
