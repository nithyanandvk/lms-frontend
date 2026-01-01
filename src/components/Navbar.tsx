import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }

    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="logo" onClick={closeMenu}>
            <span className="logo-text">EXAMSPRO</span>
          </Link>
          <button 
            className={`mobile-menu-toggle ${isMenuOpen ? 'active' : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <ul className={`nav-pills ${isMenuOpen ? 'active' : ''}`}>
            {isAuthenticated ? (
              <>
                {user && (
                  <li className="user-name-display">
                    <span className="user-name-text">{user.name}</span>
                  </li>
                )}
                <li>
                  <Link 
                    to="/profile" 
                    className={`nav-pill ${isActive('/profile') ? 'active' : ''}`} 
                    onClick={closeMenu}
                  >
                    <svg className="profile-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span className="nav-text">Profile</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/exams" 
                    className={`nav-pill ${isActive('/exams') ? 'active' : ''}`} 
                    onClick={closeMenu}
                  >
                    <span className="nav-text">Exams</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/codingplatform" 
                    className={`nav-pill ${isActive('/codingplatform') ? 'active' : ''}`} 
                    onClick={closeMenu}
                  >
                    <span className="nav-text">Coding Platform</span>
                  </Link>
                </li>
                <li>
                  <button 
                    className="signin-button"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link 
                  to="/login" 
                  className="signin-button"
                  onClick={closeMenu}
                >
                  Sign In
                </Link>
              </li>
            )}
          </ul>
        </div>
      </nav>
      {isMenuOpen && (
        <div 
          className="menu-backdrop" 
          onClick={closeMenu}
          aria-hidden="true"
        ></div>
      )}
    </>
  );
};

export default Navbar;

