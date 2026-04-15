import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { FiSearch, FiEdit2, FiTrash2, FiPlus, FiBookOpen } from 'react-icons/fi';

const BooksList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchGenres();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [search, genre, page]);

  const fetchGenres = async () => {
    try {
      const { data } = await api.get('/books/genres');
      setGenres(data.genres);
    } catch (err) {
      console.error('Failed to load genres');
    }
  };

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/books?search=${search}&genre=${genre}&page=${page}&limit=10`);
      setBooks(data.books);
      setTotalPages(data.totalPages);
    } catch (err) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const handleIssue = async (id) => {
    try {
      const { data } = await api.post('/transactions/issue', { bookId: id });
      toast.success(data.message);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to issue book');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Book deleted successfully');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete book');
    }
  };

  return (
    <div className="page-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <h1 className="section-title" style={{ marginBottom: 0 }}>Library Catalog</h1>
        {isAdmin && (
          <Link to="/books/add" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <FiPlus /> Add Book
          </Link>
        )}
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
          <FiSearch style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            className="input-field"
            placeholder="Search by title, author, or genre..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ paddingLeft: '48px', borderRadius: '30px' }}
          />
        </div>
        <select 
          className="input-field" 
          style={{ width: '200px', borderRadius: '30px' }}
          value={genre}
          onChange={(e) => {
            setGenre(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Genres</option>
          {genres.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loader" style={{ margin: '100px auto' }} />
      ) : books.length === 0 ? (
        <div className="glass-card empty-state">
          <div>📚</div>
          <h3>No books found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
            {books.map((book) => (
              <div key={book._id} className="book-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ height: '200px', background: 'var(--bg-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {book.coverImage ? (
                    <img src={`http://localhost:5000${book.coverImage}`} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <FiBookOpen size={48} color="var(--text-secondary)" />
                  )}
                  <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                    <span className={`badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {book.availableCopies > 0 ? 'Available' : 'Out'}
                    </span>
                  </div>
                </div>
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>{book.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>{book.author}</p>
                  
                  <div style={{ marginTop: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span className="badge-gray" style={{ borderRadius: '4px' }}>{book.genre}</span>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        {book.availableCopies} / {book.totalCopies} copies
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      {!isAdmin ? (
                        <button
                          onClick={() => handleIssue(book._id)}
                          className="btn-primary"
                          style={{ width: '100%' }}
                          disabled={book.availableCopies === 0}
                        >
                          {book.availableCopies === 0 ? 'Not Available' : 'Issue Book'}
                        </button>
                      ) : (
                        <>
                          <button onClick={() => navigate(`/books/edit/${book._id}`)} className="btn-secondary" style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                            <FiEdit2 />
                          </button>
                          <button onClick={() => handleDelete(book._id)} className="btn-danger" style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                            <FiTrash2 />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button 
                className="page-btn" 
                disabled={page === 1} 
                onClick={() => setPage(page - 1)}
              >&lt;</button>
              {[...Array(totalPages)].map((_, i) => (
                <button 
                  key={i} 
                  className={`page-btn ${page === i + 1 ? 'active' : ''}`}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                className="page-btn" 
                disabled={page === totalPages} 
                onClick={() => setPage(page + 1)}
              >&gt;</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BooksList;
