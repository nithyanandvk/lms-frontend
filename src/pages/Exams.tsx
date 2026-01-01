import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { studentAPI } from '../utils/api';
import './Exams.css';

interface Exam {
  id: string;
  name: string;
  image: string;
  maxMarks: number;
  openTime: string;
  closeTime: string;
  date: string;
  mode: 'Mandatory' | 'Practice';
  completed?: boolean;
  score?: number;
  completionTime?: string;
}

type FilterMode = 'Mandatory' | 'Practice' | 'History';

const Exams = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeFilter, setActiveFilter] = useState<FilterMode>('Mandatory');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeExams, setActiveExams] = useState<Exam[]>([]);
  const [completedExams, setCompletedExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Load assessments on mount and when filter changes
  useEffect(() => {
    if (isAuthenticated) {
      loadAssessments();
    }
  }, [isAuthenticated, activeFilter]);

  const loadAssessments = async () => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError('');
    
    try {
      if (activeFilter === 'History') {
        const response = await studentAPI.getCompletedAssessments();
        if (response.success) {
          setCompletedExams(response.assessments);
        } else {
          setError(response.message || 'Failed to load completed assessments');
        }
      } else {
        const response = await studentAPI.getAssessments();
        if (response.success) {
          setActiveExams(response.assessments);
          console.log(`Loaded ${response.assessments.length} assessments for ${activeFilter} filter`);
        } else {
          setError(response.message || 'Failed to load assessments');
        }
      }
    } catch (error: unknown) {
      console.error('Failed to load assessments:', error);
      setError('Failed to load assessments. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getFilteredExams = () => {
    if (activeFilter === 'History') {
      let filtered = completedExams;
      if (searchQuery.trim()) {
        filtered = completedExams.filter(exam =>
          exam.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      return filtered;
    }
    return activeExams.filter(exam => exam.mode === activeFilter);
  };

  const filteredExams = getFilteredExams();
  
  // Refresh data every 30 seconds for real-time updates
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const interval = setInterval(() => {
      loadAssessments();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [isAuthenticated, activeFilter]);

  const getScorePercentage = (score: number, maxMarks: number) => {
    return ((score / maxMarks) * 100).toFixed(1);
  };

  return (
    <div className="exams-page">
      <div className="exams-container">
        <div className="exams-header">
          <div>
            <h1 className="exams-title">Exams</h1>
            <p className="exams-subtitle">View and manage your examinations</p>
          </div>
          <button 
            onClick={loadAssessments}
            disabled={isLoading}
            style={{
              padding: '0.5rem 1rem',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              color: '#ffffff',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}
            title="Refresh assessments"
          >
            {isLoading ? 'Loading...' : '↻ Refresh'}
          </button>
        </div>

        <div className="filter-bar">
          <button
            className={`filter-button ${activeFilter === 'Mandatory' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('Mandatory');
              setSearchQuery('');
            }}
          >
            Mandatory
          </button>
          <button
            className={`filter-button ${activeFilter === 'Practice' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('Practice');
              setSearchQuery('');
            }}
          >
            Practice
          </button>
          <button
            className={`filter-button ${activeFilter === 'History' ? 'active' : ''}`}
            onClick={() => setActiveFilter('History')}
          >
            History
          </button>
        </div>

        {activeFilter === 'History' && (
          <div className="search-container">
            <div className="search-box">
              <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Search exams by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
        )}

        {isLoading && (
          <div className="loading-message" style={{ textAlign: 'center', padding: '2rem', color: '#ffffff' }}>
            Loading assessments...
          </div>
        )}
        
        {error && (
          <div className="error-message" style={{ 
            padding: '1rem', 
            marginBottom: '1rem', 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.3)', 
            borderRadius: '10px', 
            color: '#ef4444', 
            textAlign: 'center' 
          }}>
            {error}
          </div>
        )}

        {!isLoading && (
          <>
            {activeFilter === 'History' ? (
              <div className="history-list">
                {filteredExams.length > 0 ? (
                  <div className="history-table">
                    <div className="history-header">
                      <div className="history-header-cell">Exam Name</div>
                      <div className="history-header-cell">Score</div>
                      <div className="history-header-cell">Percentage</div>
                      <div className="history-header-cell">Completion Time</div>
                    </div>
                    {filteredExams.map((exam) => (
                      <div key={exam.id} className="history-row">
                        <div className="history-cell history-name" data-label="Name">{exam.name}</div>
                        <div className="history-cell history-score" data-label="Score">
                          {exam.score ?? 0} / {exam.maxMarks}
                        </div>
                        <div className={`history-cell history-percentage ${(exam.score ?? 0) >= exam.maxMarks * 0.6 ? 'pass' : 'fail'}`} data-label="Percentage">
                          {getScorePercentage(exam.score ?? 0, exam.maxMarks)}%
                        </div>
                        <div className="history-cell history-time" data-label="Completion Time">{exam.completionTime || 'N/A'}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-exams">
                    <p>No exams found matching your search</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="exams-grid">
                {filteredExams.length > 0 ? (
                  filteredExams.map((exam) => (
                    <div key={exam.id} className="exam-card">
                      <div className="exam-image-container">
                        <img
                          src={exam.image}
                          alt={exam.name}
                          className="exam-image"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://via.placeholder.com/400x300/000000/ffffff?text=Exam';
                          }}
                        />
                        <div className={`exam-mode-badge ${exam.mode.toLowerCase()}`}>
                          {exam.mode}
                        </div>
                      </div>

                      <div className="exam-content">
                        <h3 className="exam-name">{exam.name}</h3>

                        <div className="exam-details">
                          <div className="exam-detail-item">
                            <svg className="exam-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M12 2L2 7l10 5 10-5-10-5z" />
                              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                            </svg>
                            <span className="exam-label">Max Marks:</span>
                            <span className="exam-value">{exam.maxMarks}</span>
                          </div>

                          <div className="exam-detail-item">
                            <svg className="exam-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            <span className="exam-label">Date:</span>
                            <span className="exam-value">{formatDate(exam.date)}</span>
                          </div>

                          <div className="exam-detail-item">
                            <svg className="exam-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            <span className="exam-label">Open Time:</span>
                            <span className="exam-value">{exam.openTime}</span>
                          </div>

                          <div className="exam-detail-item">
                            <svg className="exam-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            <span className="exam-label">Close Time:</span>
                            <span className="exam-value">{exam.closeTime}</span>
                          </div>
                        </div>

                        <button 
                          className="exam-button"
                          onClick={() => navigate(`/exam/${exam.id}`)}
                          disabled={exam.completed}
                        >
                          {exam.completed 
                            ? 'Completed' 
                            : exam.mode === 'Mandatory' 
                              ? 'Start Exam' 
                              : 'Practice Now'}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-exams">
                    <p>No {activeFilter.toLowerCase()} exams available</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Exams;

