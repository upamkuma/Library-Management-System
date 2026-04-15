import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout & Guards
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Dashboard from './pages/dashboard/Dashboard';
import BooksList from './pages/books/BooksList';
import BookForm from './pages/books/BookForm';
import UsersPage from './pages/admin/UsersPage';
import TransactionsPage from './pages/admin/TransactionsPage';

const DashboardRedirect = () => {
  const { user, isAdmin } = useAuth();
  if (isAdmin) return <Navigate to="/admin-dashboard" />;
  return <Navigate to="/user-dashboard" />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1e1e2e', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }
        }} />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Protected Routes */}
          <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/books" element={<BooksList />} />
            <Route path="/my-books" element={<Dashboard />} />
            
            {/* Admin Only Routes */}
            <Route path="/books/add" element={<PrivateRoute adminOnly><BookForm /></PrivateRoute>} />
            <Route path="/books/edit/:id" element={<PrivateRoute adminOnly><BookForm /></PrivateRoute>} />
            <Route path="/admin/transactions" element={<PrivateRoute adminOnly><TransactionsPage /></PrivateRoute>} />
            <Route path="/admin/users" element={<PrivateRoute adminOnly><UsersPage /></PrivateRoute>} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
