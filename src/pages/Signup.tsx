import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';
import PasswordInput from '../components/PasswordInput';
import Notification from '../components/Notification';
import './Signup.css';

const Signup = () => {
  const navigate = useNavigate();
  
  // Dummy college list
  const colleges = [
    'Indian Institute of Technology Delhi',
    'Indian Institute of Technology Bombay',
    'Indian Institute of Technology Madras',
    'Indian Institute of Technology Kanpur',
    'Indian Institute of Technology Kharagpur',
    'Indian Institute of Technology Roorkee',
    'National Institute of Technology Trichy',
    'National Institute of Technology Warangal',
    'Birla Institute of Technology and Science',
    'Delhi Technological University',
    'Jawaharlal Nehru Technological University',
    'Anna University',
    'Vellore Institute of Technology',
    'SRM Institute of Science and Technology',
    'Manipal Institute of Technology',
  ];

  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    class: '',
    phoneNo: '',
    email: '',
    collegeName: '',
    section: '',
    role: 'Student',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showCollegeDropdown, setShowCollegeDropdown] = useState(false);
  const [collegeSearch, setCollegeSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'error' | 'success' | 'warning' | 'info' } | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCollegeDropdown(false);
      }
    };

    if (showCollegeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCollegeDropdown]);

  const filteredColleges = colleges.filter(college =>
    college.toLowerCase().includes(collegeSearch.toLowerCase())
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleCollegeSelect = (college: string) => {
    setFormData(prev => ({
      ...prev,
      collegeName: college,
    }));
    setCollegeSearch(college);
    setShowCollegeDropdown(false);
    if (errors.collegeName) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.collegeName;
        return newErrors;
      });
    }
  };

  const handleCollegeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCollegeSearch(value);
    setFormData(prev => ({
      ...prev,
      collegeName: value,
    }));
    setShowCollegeDropdown(true);
  };

  const validate = (): { isValid: boolean; errors: { [key: string]: string } } => {
    const newErrors: { [key: string]: string } = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name is too long (maximum 100 characters)';
    } else if (!/^[a-zA-Z\s'-]+$/.test(formData.name.trim())) {
      newErrors.name = 'Name can only contain letters, spaces, hyphens, and apostrophes';
    }

    // Roll Number validation
    if (!formData.rollNo.trim()) {
      newErrors.rollNo = 'Roll Number is required';
    } else if (formData.rollNo.trim().length < 3) {
      newErrors.rollNo = 'Roll Number must be at least 3 characters';
    } else if (formData.rollNo.trim().length > 50) {
      newErrors.rollNo = 'Roll Number is too long (maximum 50 characters)';
    }

    // Class validation
    if (!formData.class.trim()) {
      newErrors.class = 'Class is required';
    } else if (formData.class.trim().length < 2) {
      newErrors.class = 'Class must be at least 2 characters';
    } else if (formData.class.trim().length > 100) {
      newErrors.class = 'Class is too long (maximum 100 characters)';
    }

    // College Name validation
    if (!formData.collegeName.trim()) {
      newErrors.collegeName = 'College Name is required';
    } else if (!colleges.includes(formData.collegeName)) {
      newErrors.collegeName = 'Please select a valid college from the dropdown';
    }

    // Email validation (optional but validated if provided)
    if (formData.email && formData.email.trim()) {
      if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
        newErrors.email = 'Please enter a valid email address';
      } else if (formData.email.trim().length > 100) {
        newErrors.email = 'Email is too long (maximum 100 characters)';
      }
    }

    // Phone Number validation (optional but validated if provided)
    if (formData.phoneNo && formData.phoneNo.trim()) {
      const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,15}$/;
      if (!phoneRegex.test(formData.phoneNo.trim())) {
        newErrors.phoneNo = 'Please enter a valid phone number';
      } else if (formData.phoneNo.trim().length > 20) {
        newErrors.phoneNo = 'Phone number is too long (maximum 20 characters)';
      }
    }

    // Section validation (optional)
    if (formData.section && formData.section.trim().length > 50) {
      newErrors.section = 'Section is too long (maximum 50 characters)';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (formData.password.length > 128) {
      newErrors.password = 'Password is too long (maximum 128 characters)';
    }

    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0, errors: newErrors };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors and notifications
    setErrors({});
    setNotification(null);
    
    const validationResult = validate();
    if (!validationResult.isValid) {
      // Show validation errors as notification
      const firstError = Object.values(validationResult.errors)[0];
      if (firstError) {
        setNotification({ message: firstError, type: 'error' });
      }
      return;
    }
    
    setIsLoading(true);
    try {
      const { confirmPassword, ...signupData } = formData;
      const response = await authAPI.signup(signupData);
      if (response.success) {
        setNotification({ message: 'Account created successfully! Redirecting to login...', type: 'success' });
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error: unknown) {
      let errorMessage = 'Signup failed. Please try again.';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string }; status?: number } };
        
        if (axiosError.response) {
          const status = axiosError.response.status;
          const message = axiosError.response.data?.message;
          
          // Handle different error types
          if (status === 400) {
            errorMessage = message || 'Invalid request. Please check all fields and try again.';
          } else if (status === 409) {
            errorMessage = message || 'User already exists with this email or roll number.';
          } else if (status === 422) {
            errorMessage = message || 'Validation error. Please check your input.';
          } else if (status === 429) {
            errorMessage = 'Too many signup attempts. Please try again later.';
          } else if (status === 500) {
            errorMessage = 'Server error. Please try again later.';
          } else if (status === 503) {
            errorMessage = 'Service temporarily unavailable. Please try again later.';
          } else if (message) {
            errorMessage = message;
          }
        } else if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      // Show error as notification
      setNotification({ message: errorMessage, type: 'error' });
      setErrors({ submit: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        <div className="signup-card">
          <div className="signup-header">
            <h1 className="signup-title">EXAMSPRO</h1>
            <p className="signup-subtitle">Create Your Account</p>
          </div>

          <form className="signup-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">
                  Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={errors.name ? 'error' : ''}
                  placeholder="Enter your name"
                  required
                />
                {errors.name && <span className="error-message">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="rollNo">
                  Roll Number <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="rollNo"
                  name="rollNo"
                  value={formData.rollNo}
                  onChange={handleChange}
                  className={errors.rollNo ? 'error' : ''}
                  placeholder="Enter roll number"
                  required
                />
                {errors.rollNo && <span className="error-message">{errors.rollNo}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="class">
                  Class <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="class"
                  name="class"
                  value={formData.class}
                  onChange={handleChange}
                  className={errors.class ? 'error' : ''}
                  placeholder="e.g., B.Tech CSE"
                  required
                />
                {errors.class && <span className="error-message">{errors.class}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="collegeName">
                  College Name <span className="required">*</span>
                </label>
                <div className="dropdown-wrapper" ref={dropdownRef}>
                  <input
                    type="text"
                    id="collegeName"
                    name="collegeName"
                    value={collegeSearch}
                    onChange={handleCollegeSearch}
                    onFocus={() => setShowCollegeDropdown(true)}
                    className={errors.collegeName ? 'error' : ''}
                    placeholder="Search and select college"
                    required
                  />
                  {showCollegeDropdown && filteredColleges.length > 0 && (
                    <div className="dropdown-list">
                      {filteredColleges.map((college, index) => (
                        <div
                          key={index}
                          className="dropdown-item"
                          onClick={() => handleCollegeSelect(college)}
                        >
                          {college}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {errors.collegeName && <span className="error-message">{errors.collegeName}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phoneNo">Phone Number</label>
                <input
                  type="tel"
                  id="phoneNo"
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  className={errors.phoneNo ? 'error' : ''}
                  placeholder="Enter phone number"
                />
                {errors.phoneNo && <span className="error-message">{errors.phoneNo}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? 'error' : ''}
                  placeholder="Enter your email"
                />
                {errors.email && <span className="error-message">{errors.email}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="section">Section</label>
                <input
                  type="text"
                  id="section"
                  name="section"
                  value={formData.section}
                  onChange={handleChange}
                  placeholder="Enter section"
                />
              </div>

              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <PasswordInput
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password (min 6 characters)"
                  className={errors.password ? 'error' : ''}
                  required
                  label="Password"
                />
                {errors.password && <span className="error-message">{errors.password}</span>}
              </div>

              <div className="form-group">
                <PasswordInput
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className={errors.confirmPassword ? 'error' : ''}
                  required
                  label="Confirm Password"
                />
                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
              </div>
            </div>

            {errors.submit && <span className="error-message" style={{ display: 'block', marginBottom: '10px' }}>{errors.submit}</span>}
            <button type="submit" className="signup-button" disabled={isLoading}>
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          {notification && (
            <Notification
              message={notification.message}
              type={notification.type}
              onClose={() => setNotification(null)}
            />
          )}

          <div className="signup-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="link">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;

