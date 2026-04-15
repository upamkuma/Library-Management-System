import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiBookOpen, FiClock, FiCheckCircle, FiRotateCcw } from 'react-icons/fi';

const UserDashboard = () => {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [returnedBooks, setReturnedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('currently-issued');

  useEffect(() => {
    fetchMyBooks();
  }, []);

  const fetchMyBooks = async () => {
    try {
      setLoading(true);
      const [issuedRes, returnedRes] = await Promise.all([
        api.get('/transactions/my?status=issued'),
        api.get('/transactions/my?status=returned')
      ]);
      setIssuedBooks(issuedRes.data.transactions);
      setReturnedBooks(returnedRes.data.transactions);
    } catch (err) {
      toast.error('Failed to load your books');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (id) => {
    try {
      const { data } = await api.post(`/transactions/return/${id}`);
      toast.success(data.message);
      fetchMyBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to return book');
    }
  };

  if (loading) return <div className="loader" style={{ margin: '100px auto' }} />;

  return (
    <div className="page-container fade-in">
      <h1 className="section-title">My Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '12px', background: 'rgba(99,102,241,0.15)', borderRadius: '12px', color: '#818cf8', fontSize: '24px' }}>
              <FiBookOpen />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Currently Reading</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{issuedBooks.length}</h3>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '12px', background: 'rgba(16,185,129,0.15)', borderRadius: '12px', color: '#10b981', fontSize: '24px' }}>
              <FiCheckCircle />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Books Returned</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{returnedBooks.length}</h3>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <button 
          onClick={() => setActiveTab('currently-issued')}
          className={`tab-btn ${activeTab === 'currently-issued' ? 'active' : ''}`}
          style={{ 
            padding: '12px 4px', 
            background: 'none', 
            border: 'none', 
            color: activeTab === 'currently-issued' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 600,
            borderBottom: activeTab === 'currently-issued' ? '2px solid var(--primary)' : '2px solid transparent',
            cursor: 'pointer'
          }}
        >
          Currently Issued
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          style={{ 
            padding: '12px 4px', 
            background: 'none', 
            border: 'none', 
            color: activeTab === 'history' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 600,
            borderBottom: activeTab === 'history' ? '2px solid var(--primary)' : '2px solid transparent',
            cursor: 'pointer'
          }}
        >
          Borrowing History
        </button>
      </div>
      
      {activeTab === 'currently-issued' ? (
        issuedBooks.length === 0 ? (
          <div className="glass-card empty-state">
            <div>📚</div>
            <h3>No books issued right now</h3>
            <p>Head over to the library and find your next read!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {issuedBooks.map((tx) => {
              const overdue = new Date(tx.dueDate) < new Date();
              return (
                <div key={tx._id} className="book-card" style={{ padding: '20px', borderLeft: overdue ? '4px solid var(--danger)' : '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                    <div style={{
                      width: '60px', height: '80px', background: 'var(--bg-dark)',
                      borderRadius: '6px', flexShrink: 0, overflow: 'hidden'
                    }}>
                      {tx.bookId?.coverImage ? (
                        <img src={`http://localhost:5000${tx.bookId.coverImage}`} alt={tx.bookId?.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                          <FiBookOpen size={24} />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>{tx.bookId?.title}</h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{tx.bookId?.author}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: overdue ? 'var(--danger)' : 'var(--text-secondary)', marginBottom: '20px' }}>
                    <FiClock /> Due: <span>{new Date(tx.dueDate).toLocaleDateString()}</span>
                    {overdue && <span className="badge badge-danger">Overdue</span>}
                  </div>

                  <button onClick={() => handleReturn(tx._id)} className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <FiRotateCcw /> Return Book
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : (
        returnedBooks.length === 0 ? (
          <div className="glass-card empty-state">
            <div>📜</div>
            <h3>No history yet</h3>
            <p>Your returned books will appear here.</p>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: 'rgba(255,255,255,0.05)' }}>
                <tr>
                  <th style={{ padding: '16px' }}>Book</th>
                  <th style={{ padding: '16px' }}>Issued Date</th>
                  <th style={{ padding: '16px' }}>Returned Date</th>
                  <th style={{ padding: '16px' }}>Fine</th>
                </tr>
              </thead>
              <tbody>
                {returnedBooks.map(tx => (
                  <tr key={tx._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ fontWeight: 600 }}>{tx.bookId?.title || 'Deleted Book'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{tx.bookId?.author}</div>
                    </td>
                    <td style={{ padding: '16px' }}>{new Date(tx.issueDate).toLocaleDateString()}</td>
                    <td style={{ padding: '16px' }}>{tx.returnDate ? new Date(tx.returnDate).toLocaleDateString() : '-'}</td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ color: tx.fineAmount > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
                          {tx.fineAmount > 0 ? `₹${tx.fineAmount}` : 'Nil'}
                        </span>
                        {tx.fineAmount > 0 && (
                          <button 
                            onClick={() => toast.success('Fine Payment successful (Demo)')}
                            className="btn-success" 
                            style={{ padding: '4px 12px', fontSize: '11px' }}
                          >
                            Pay Fine
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
};

export default UserDashboard;

