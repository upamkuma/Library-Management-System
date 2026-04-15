import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiActivity, FiDownload, FiUser, FiBook, FiClock } from 'react-icons/fi';

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get('/transactions');
      setTransactions(data.transactions);
    } catch (err) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/transactions/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transactions.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error('Export failed');
    }
  };

  if (loading) return <div className="loader" style={{ margin: '100px auto' }} />;

  return (
    <div className="page-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 className="section-title" style={{ marginBottom: 0 }}>
          <FiActivity style={{ marginRight: '12px' }} /> Transaction Logs
        </h1>
        <button onClick={handleExport} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiDownload /> Export CSV
        </button>
      </div>

      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Book</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Fine</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FiUser size={14} color="var(--text-secondary)" />
                    <div>
                      <div style={{ fontWeight: 600 }}>{tx.userId?.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{tx.userId?.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FiBook size={14} color="var(--text-secondary)" />
                    <span>{tx.bookId?.title}</span>
                  </div>
                </td>
                <td>{new Date(tx.issueDate).toLocaleDateString()}</td>
                <td>{new Date(tx.dueDate).toLocaleDateString()}</td>
                <td>{tx.returnDate ? new Date(tx.returnDate).toLocaleDateString() : '-'}</td>
                <td style={{ color: tx.fineAmount > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                  {tx.fineAmount > 0 ? `₹${tx.fineAmount}` : '-'}
                </td>
                <td>
                  <span className={`badge badge-${tx.status === 'issued' ? 'warning' : 'success'}`}>
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No transactions found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionsPage;
