import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { studentAPI } from '../utils/api';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    examsCompleted: 0,
    examsAttended: 0,
    avgScore: 0,
    examsAssigned: 0,
    overallGrade: 'N/A',
  });
  const [isLoading, setIsLoading] = useState(true);
  
  // Don't render if not authenticated
  if (!isAuthenticated || !user) {
    return null;
  }
  
  // Load dashboard stats
  useEffect(() => {
    if (isAuthenticated) {
      loadStats();
      // Refresh every 30 seconds for real-time updates
      const interval = setInterval(() => {
        loadStats();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const response = await studentAPI.getDashboardStats();
      if (response.success && response.stats) {
        // Ensure all stats are valid numbers/strings
        const stats = {
          examsCompleted: Number(response.stats.examsCompleted) || 0,
          examsAttended: Number(response.stats.examsAttended) || 0,
          avgScore: Number(response.stats.avgScore) || 0,
          examsAssigned: Number(response.stats.examsAssigned) || 0,
          overallGrade: response.stats.overallGrade || 'N/A'
        };
        setStats(stats);
      }
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      // Set default stats on error
      setStats({
        examsCompleted: 0,
        examsAttended: 0,
        avgScore: 0,
        examsAssigned: 0,
        overallGrade: 'N/A'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <h2 className="dashboard-title">
          {user ? `${user.name}'s Dashboard` : 'Student Dashboard'}
        </h2>
        {user && (
          <div className="dashboard-user-info">
            <p className="dashboard-roll-no">Roll No: {user.rollNo || 'N/A'}</p>
            <p className="dashboard-class">{user.class || 'N/A'}</p>
            {user.collegeName && (
              <p className="dashboard-college">{user.collegeName}</p>
            )}
          </div>
        )}
      </div>

      <div className="dashboard-content">
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#ffffff' }}>
            Loading dashboard stats...
          </div>
        ) : (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <h3 className="stat-label">Exams Completed</h3>
                <p className="stat-value">{stats.examsCompleted}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <h3 className="stat-label">Exams Attended</h3>
                <p className="stat-value">{stats.examsAttended}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📈</div>
              <div className="stat-info">
                <h3 className="stat-label">Average Score</h3>
                <p className="stat-value">
                  {stats.avgScore && typeof stats.avgScore === 'number' && !isNaN(stats.avgScore)
                    ? `${Number(stats.avgScore).toFixed(2)}%`
                    : '0.00%'}
                </p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-info">
                <h3 className="stat-label">Exams Assigned</h3>
                <p className="stat-value">{stats.examsAssigned}</p>
              </div>
            </div>

            <div className="stat-card stat-card-large">
              <div className="stat-icon">⭐</div>
              <div className="stat-info">
                <h3 className="stat-label">Overall Grade</h3>
                <p className="stat-value-large">{stats.overallGrade || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;

