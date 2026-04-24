import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaScroll, FaPlusCircle, FaChartBar, FaSignOutAlt, FaFire } from 'react-icons/fa';
import './Layout.css';

// Navbar component 
const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Don't render the navbar if no user is logged in
  if (!user) return null;

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      
      <div className="nav-brand">
        <Link to="/dashboard">
          <FaFire className="brand-icon" />
          <span>Focus Quest</span>
        </Link>
      </div>

      
      <div className="nav-links">
        <Link to="/dashboard" className={isActive('/dashboard')}>
          <FaChartBar /> <span>Dashboard</span>
        </Link>
        <Link to="/quests" className={isActive('/quests')}>
          <FaScroll /> <span>My Quests</span>
        </Link>
        <Link to="/quests/create" className={isActive('/quests/create')}>
          <FaPlusCircle /> <span>New Quest</span>
        </Link>
      </div>

      
      <div className="nav-user">
        <span className="nav-username">⚔️ {user.username}</span>
        <button onClick={handleLogout} className="logout-btn">
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;