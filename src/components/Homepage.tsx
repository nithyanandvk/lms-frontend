import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StudentDashboard from './StudentDashboard';
import './Homepage.css';

const Homepage = () => {
  const { user, isAuthenticated } = useAuth();
  const userName = user?.name || 'Guest';
  const dashboardRef = useRef<HTMLDivElement>(null);

  const scrollToDashboard = () => {
    dashboardRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  return (
    <div className="homepage">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">EXAMPRO</h1>
          <p className="hero-subtitle">
            Welcome <span className="highlighted-name">{userName.toUpperCase()}</span>
          </p>
          {!isAuthenticated && (
            <div className="auth-prompt">
              <p className="auth-prompt-text">Sign in to access your dashboard and exams</p>
              <Link to="/login" className="auth-prompt-button">
                Sign In
              </Link>
            </div>
          )}
        </div>
        {isAuthenticated && (
          <button className="scroll-arrow" onClick={scrollToDashboard} aria-label="Scroll to dashboard">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </button>
        )}
      </section>
      {isAuthenticated && (
        <div ref={dashboardRef}>
          <StudentDashboard />
        </div>
      )}
    </div>
  );
};

export default Homepage;

