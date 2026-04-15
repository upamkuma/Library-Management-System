import { useEffect, useState } from 'react';
import api from '../../services/api';
import { FiBook, FiList, FiCheckCircle, FiDollarSign, FiBarChart2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState({ dailyIssues: [], popularBooks: [] });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsRes, analyticsRes] = await Promise.all([
          api.get('/transactions/stats'),
          api.get('/transactions/analytics')
        ]);
        setStats(statsRes.data.stats);
        setRecentTransactions(statsRes.data.recentTransactions);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const issueChartData = {
    labels: analytics.dailyIssues.map(i => i._id),
    datasets: [
      {
        label: 'Books Issued',
        data: analytics.dailyIssues.map(i => i.count),
        backgroundColor: 'rgba(99, 102, 241, 0.5)',
        borderColor: 'var(--primary)',
        borderWidth: 1,
      },
    ],
  };

  const popularChartData = {
    labels: analytics.popularBooks.map(b => b.title),
    datasets: [
      {
        label: 'Issue Count',
        data: analytics.popularBooks.map(b => b.count),
        backgroundColor: [
          'rgba(99, 102, 241, 0.6)',
          'rgba(139, 92, 246, 0.6)',
          'rgba(6, 182, 212, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(245, 158, 11, 0.6)',
        ],
        borderWidth: 0,
      },
    ],
  };

  if (loading) return <div className="loader" style={{ margin: '100px auto' }} />;

  return (
    <div className="page-container fade-in">
      <h1 className="section-title">Dashboard Overview</h1>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ padding: '12px', background: 'rgba(99,102,241,0.15)', borderRadius: '12px', color: '#818cf8', fontSize: '24px' }}>
              <FiBook />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Total Books</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{stats?.totalBooks || 0}</h3>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.15)', borderRadius: '12px', color: '#60a5fa', fontSize: '24px' }}>
              <FiUsers />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Total Users</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{stats?.totalUsers || 0}</h3>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ padding: '12px', background: 'rgba(245,158,11,0.15)', borderRadius: '12px', color: '#fbbf24', fontSize: '24px' }}>
              <FiList />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Active Issues</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{stats?.totalIssuedTransactions || 0}</h3>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.15)', borderRadius: '12px', color: '#f87171', fontSize: '24px' }}>
              <FiClock />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Overdue Books</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{stats?.overdueCount || 0}</h3>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ padding: '12px', background: 'rgba(16,185,129,0.15)', borderRadius: '12px', color: '#34d399', fontSize: '24px' }}>
              <FiCheckCircle />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Available Copies</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>{stats?.availableCopies || 0}</h3>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
            <div style={{ padding: '12px', background: 'rgba(239,68,68,0.15)', borderRadius: '12px', color: '#f87171', fontSize: '24px' }}>
              <FiDollarSign />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>Fines Collected</p>
              <h3 style={{ fontSize: '28px', fontWeight: 800 }}>₹{stats?.totalFinesCollected || 0}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiBarChart2 /> Daily Book Issues
          </h3>
          <div style={{ height: '300px' }}>
            <Bar 
              data={issueChartData} 
              options={{ 
                responsive: true, 
                maintainAspectRatio: false,
                scales: {
                  y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                  x: { ticks: { color: '#94a3b8' }, grid: { display : false } }
                },
                plugins: { legend: { display: false } }
              }} 
            />
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Popular Books</h3>
          <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
            <Pie 
              data={popularChartData} 
              options={{ 
                responsive: true, 
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12, padding: 20 } } }
              }} 
            />
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px' }}>Recent Activity</h2>
      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Book</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentTransactions.map((tx) => (
              <tr key={tx._id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{tx.userId?.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{tx.userId?.email}</div>
                </td>
                <td>{tx.bookId?.title}</td>
                <td>{new Date(tx.issueDate).toLocaleDateString()}</td>
                <td>{new Date(tx.dueDate).toLocaleDateString()}</td>
                <td>
                  <span className={`badge badge-${tx.status === 'issued' ? 'warning' : 'success'}`}>
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
            {recentTransactions.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>No recent activity to show</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
