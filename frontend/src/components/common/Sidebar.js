import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: '▦' },
    { to: '/admin/users', label: 'Users', icon: '👥' },
    { to: '/admin/stores', label: 'Stores', icon: '🏪' },
  ],
  user: [
    { to: '/user/stores', label: 'Browse Stores', icon: '🏪' },
    { to: '/user/password', label: 'Change Password', icon: '🔒' },
  ],
  store_owner: [
    { to: '/owner/dashboard', label: 'Dashboard', icon: '▦' },
    { to: '/owner/password', label: 'Change Password', icon: '🔒' },
  ],
};

const roleLabel = {
  admin: 'System Administrator',
  user: 'Normal User',
  store_owner: 'Store Owner',
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = navItems[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>MyKiranaHub</h2>
        <span>{user?.name?.split(' ')[0]} · {roleLabel[user?.role]}</span>
      </div>
      <nav className="sidebar-nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="btn-logout" onClick={handleLogout}>
          <span>↩</span> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
