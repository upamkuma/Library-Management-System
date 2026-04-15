# Library Management System

A full-stack application built with React, Node.js, Express, and MongoDB.

## Features

### 📚 Book Management
- **Catalog**: Search by title, author, or genre.
- **Filter**: Filter books by category/genre.
- **Pagination**: Browse books with 10 books per page.
- **Image Upload**: Admin can upload book covers using Multer.

### 🔄 Transaction Flow
- **Issue Book**: Users can issue books for 7 days.
- **Return Book**: Users can return books. Late returns automatically incur fines.
- **Fine System**: ₹10 per day fine if returned after the due date.

### 👤 User Features
- **Dashboard**: Track currently reading books and borrowing history.
- **Auth**: Secure login and registration with JWT.
- **Dark Mode**: Toggle between dark and light themes.

### 🛡️ Role-Based Access Control (RBAC)
- **Admin**: Full control over books stack, user management, and detailed transaction logs.
- **User**: Search catalog, issue books, and manage personal borrowing history.

### 📊 Advanced Admin Dashboard
- **Analytics**: Visualization of daily book issues and popular titles using Chart.js.
- **Live Counters**: Track total books, active library members, and overdue items.
- **Data Export**: One-click Export to CSV for all transaction logs.

### 🕒 Pro Features
- **Auto Overdue Detection**: Real-time identification of books past their due date.
- **Fine Management**: Automatic fine calculation (₹10/day) and "Pay Fine" UI workflow.
- **Activity Logs**: Detailed tracking of every issuance and return.
- **Responsive Design**: fully mobile-friendly glassmorphic UI.

## Getting Started

### Prerequisites
- Node.js & npm
- MongoDB Atlas or Local instance
- Multer (for image storage, uses local `/uploads` folder)

### Installation
1. Clone the repository.
2. Run `npm run install-all` in the root directory to install all dependencies.
3. Configure `.env` in the `server` folder.
4. Run `npm run dev` to launch the dev servers.

## API Documentation

### Admin
- `GET /api/admin/users` - Get all registered members
- `GET /api/transactions/analytics` - Fetch chart data
- `GET /api/transactions/export` - Download CSV report

### Auth
- `POST /api/auth/register` - Register with role selection
- `POST /api/auth/login` - Secure JWT login

### Books
- `GET /api/books` - paginated catalog with search/filter
- `POST /api/books` - Add book with cover upload (Admin)

### Transactions
- `POST /api/transactions/issue` - Issue 7-day rental
- `POST /api/transactions/return/:id` - Return book and calculate fine

