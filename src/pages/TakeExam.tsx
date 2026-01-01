import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { studentAPI } from '../utils/api';
import './TakeExam.css';

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  options: string[];
  points: number;
  explanation?: string;
}

interface TakeExamProps {}

const TakeExam = ({}: TakeExamProps) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [assessment, setAssessment] = useState<any>(null);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const [isStarted, setIsStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (id) {
      loadAssessment();
    }
  }, [id, isAuthenticated, navigate]);

  useEffect(() => {
    if (isStarted && timeRemaining > 0 && !result && !isSubmitting) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Auto-submit when time runs out
            const autoSubmit = async () => {
              try {
                const answersArray = Object.entries(answers).map(([questionId, answer]) => ({
                  questionId,
                  answer: answer || ''
                }));
                const response = await studentAPI.submitExam(id!, answersArray);
                if (response.success) {
                  setResult(response.result);
                }
              } catch (error) {
                console.error('Auto-submit error:', error);
              }
            };
            autoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isStarted, timeRemaining, result, isSubmitting, answers, id]);

  const loadAssessment = async () => {
    try {
      const response = await studentAPI.getAssessment(id!);
      if (response.success) {
        setAssessment(response.assessment);
        if (response.existingSubmission) {
          // Load existing answers if exam was started before
          const existingAnswers: { [key: string]: string } = {};
          response.existingSubmission.answers.forEach((ans: any) => {
            existingAnswers[ans.questionId] = ans.answer;
          });
          setAnswers(existingAnswers);
          setIsStarted(true);
          // Calculate remaining time
          const elapsed = Math.floor((new Date().getTime() - new Date(response.existingSubmission.startedAt).getTime()) / 1000);
          const remaining = (response.assessment.duration * 60) - elapsed;
          setTimeRemaining(Math.max(0, remaining));
        }
      } else {
        setError(response.message || 'Failed to load assessment');
      }
    } catch (error: unknown) {
      console.error('Failed to load assessment:', error);
      setError('Failed to load assessment. Please try again.');
    }
  };

  const handleStartExam = async () => {
    try {
      const response = await studentAPI.startExam(id!);
      if (response.success) {
        setIsStarted(true);
        setTimeRemaining(assessment.duration * 60);
      }
    } catch (error: unknown) {
      console.error('Failed to start exam:', error);
      setError('Failed to start exam. Please try again.');
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestion < assessment.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!confirm('Are you sure you want to submit? You cannot change your answers after submission.')) {
      return;
    }

    setIsSubmitting(true);
    try {
      const answersArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));

      const response = await studentAPI.submitExam(id!, answersArray);
      if (response.success) {
        setResult(response.result);
      } else {
        setError(response.message || 'Failed to submit exam');
      }
    } catch (error: unknown) {
      console.error('Failed to submit exam:', error);
      setError('Failed to submit exam. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isAuthenticated) {
    return null;
  }

  if (result) {
    return (
      <div className="exam-result-page">
        <div className="exam-result-container">
          <h1 className="result-title">Exam Results</h1>
          <div className="result-summary">
            <div className="result-card">
              <h2>Score</h2>
              <p className="result-score">{result.score} / {result.totalMarks}</p>
            </div>
            <div className="result-card">
              <h2>Percentage</h2>
              <p className="result-percentage">{result.percentage}%</p>
            </div>
            <div className="result-card">
              <h2>Time Spent</h2>
              <p className="result-time">{result.timeSpent || 0} minutes</p>
            </div>
          </div>
          <button 
            className="back-button"
            onClick={() => navigate('/exams')}
          >
            Back to Exams
          </button>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="exam-loading">
        <p>{error || 'Loading assessment...'}</p>
      </div>
    );
  }

  if (!isStarted) {
    return (
      <div className="exam-start-page">
        <div className="exam-start-container">
          <h1 className="exam-title">{assessment.title}</h1>
          {assessment.description && (
            <p className="exam-description">{assessment.description}</p>
          )}
          <div className="exam-info">
            <div className="info-item">
              <span className="info-label">Duration:</span>
              <span className="info-value">{assessment.duration} minutes</span>
            </div>
            <div className="info-item">
              <span className="info-label">Total Marks:</span>
              <span className="info-value">{assessment.totalMarks}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Questions:</span>
              <span className="info-value">{assessment.questions.length}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Mode:</span>
              <span className="info-value">{assessment.mode}</span>
            </div>
          </div>
          {assessment.instructions && (
            <div className="exam-instructions">
              <h3>Instructions</h3>
              <p>{assessment.instructions}</p>
            </div>
          )}
          <button className="start-exam-button" onClick={handleStartExam}>
            Start Exam
          </button>
        </div>
      </div>
    );
  }

  const question = assessment.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / assessment.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="take-exam-page">
      <div className="exam-header">
        <div className="exam-header-left">
          <h2>{assessment.title}</h2>
          <div className="exam-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span className="progress-text">
              Question {currentQuestion + 1} of {assessment.questions.length}
            </span>
          </div>
        </div>
        <div className="exam-header-right">
          <div className={`timer ${timeRemaining < 300 ? 'timer-warning' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {formatTime(timeRemaining)}
          </div>
          <div className="answered-count">
            Answered: {answeredCount} / {assessment.questions.length}
          </div>
        </div>
      </div>

      {error && (
        <div className="exam-error">{error}</div>
      )}

      <div className="exam-content">
        <div className="question-card">
          <div className="question-header">
            <span className="question-number">Question {currentQuestion + 1}</span>
            <span className="question-points">{question.points} point{question.points !== 1 ? 's' : ''}</span>
          </div>
          <h3 className="question-text">{question.questionText}</h3>

          <div className="answer-section">
            {question.questionType === 'multiple-choice' ? (
              <div className="options-list">
                {question.options.map((option: string, index: number) => (
                  <label key={index} className="option-label">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={answers[question.id] === option}
                      onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    />
                    <span className="option-text">{option}</span>
                  </label>
                ))}
              </div>
            ) : question.questionType === 'true-false' ? (
              <div className="options-list">
                {['True', 'False'].map((option) => (
                  <label key={option} className="option-label">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={answers[question.id] === option}
                      onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    />
                    <span className="option-text">{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                className="text-answer"
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                placeholder="Type your answer here..."
                rows={6}
              />
            )}
          </div>
        </div>

        <div className="exam-navigation">
          <button
            className="nav-button"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            Previous
          </button>
          <div className="question-indicators">
            {assessment.questions.map((q: Question, index: number) => (
              <button
                key={q.id}
                className={`question-indicator ${
                  index === currentQuestion ? 'active' : ''
                } ${answers[q.id] ? 'answered' : ''}`}
                onClick={() => setCurrentQuestion(index)}
                title={`Question ${index + 1}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          {currentQuestion === assessment.questions.length - 1 ? (
            <button
              className="nav-button submit-button"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Exam'}
            </button>
          ) : (
            <button
              className="nav-button"
              onClick={handleNext}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TakeExam;

