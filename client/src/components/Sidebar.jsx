import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome, FiBook, FiPlusSquare, FiList, FiLogOut, FiUsers, FiTrendingUp
} from 'react-icons/fi';

const Sidebar = ({ open, setOpen }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = isAdmin
    ? [
        { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
        { to: '/books', icon: <FiBook />, label: 'All Books' },
        { to: '/books/add', icon: <FiPlusSquare />, label: 'Add Book' },
        { to: '/admin/transactions', icon: <FiList />, label: 'Transactions' },
        { to: '/admin/users', icon: <FiUsers />, label: 'Users' },
      ]
    : [
        { to: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
        { to: '/books', icon: <FiBook />, label: 'Browse Books' },
        { to: '/my-books', icon: <FiTrendingUp />, label: 'My Books' },
      ];

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={`sidebar ${open ? 'open' : ''}`} style={{ zIndex: 50 }}>
        {/* Logo */}
        <div style={{ padding: '0 24px 32px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px'
            }}>📚</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>LibraFlow</div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                {isAdmin ? 'Admin Panel' : 'Member Portal'}
              </div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '14px', lineHeight: 1.2 }}>{user?.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                {user?.role}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '16px 0', flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <span style={{ fontSize: '18px' }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
          <button
            onClick={handleLogout}
            className="sidebar-nav-item"
            style={{ width: '100%', border: 'none', background: 'transparent', borderLeft: 'none', color: 'var(--danger)', gap: '12px' }}
          >
            <FiLogOut style={{ fontSize: '18px' }} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
