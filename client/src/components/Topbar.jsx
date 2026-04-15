import { useEffect, useState } from 'react';
import { FiMenu, FiBell, FiSun, FiMoon } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Topbar = ({ onMenuClick }) => {
  const { user, isAdmin } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('lms_theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lms_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="topbar">
      <button
        onClick={onMenuClick}
        style={{
          background: 'none', border: 'none', color: 'var(--text-secondary)',
          cursor: 'pointer', fontSize: '22px', display: 'flex', alignItems: 'center',
          marginRight: '16px',
        }}
        className="md:hidden"
        id="menu-toggle-btn"
      >
        <FiMenu />
      </button>

      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Welcome back,{' '}
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user?.name}</span>
          {isAdmin && (
            <span
              style={{
                marginLeft: '8px', padding: '2px 8px',
                background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
                borderRadius: '20px', fontSize: '11px', fontWeight: 600,
                color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)',
              }}
            >ADMIN</span>
          )}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button 
          onClick={toggleTheme}
          style={{ 
            background: 'none', border: 'none', color: 'var(--text-secondary)', 
            cursor: 'pointer', fontSize: '20px', display: 'flex', alignItems: 'center' 
          }}
        >
          {theme === 'dark' ? <FiSun /> : <FiMoon />}
        </button>
        <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
      </div>
    </header>
  );
};

export default Topbar;
