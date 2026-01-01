import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../utils/api';
import ProfileCard from '../components/ProfileCard';
import ScrambledText from '../components/ScrambledText';
import PasswordInput from '../components/PasswordInput';
import Notification from '../components/Notification';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string>('');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Get user details from AuthContext
  const userDetails = user ? {
    name: user.name || 'Not provided',
    class: user.class || 'Not provided',
    phoneNo: user.phoneNo || 'Not provided',
    email: user.email || 'Not provided',
    collegeName: user.collegeName || 'Not provided',
    section: user.section || 'Not provided',
    rollNo: user.rollNo || 'Not provided',
    role: user.role || 'Student',
  } : null;

  // Show loading or redirect if no user
  if (!isAuthenticated || !userDetails) {
    return null;
  }

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<{ [key: string]: string }>({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'error' | 'success' | 'warning' | 'info' } | null>(null);

  const handleImageChange = (imageUrl: string) => {
    setAvatarUrl(imageUrl);
    console.log('Image updated:', imageUrl);
  };

  const handleContactClick = () => {
    navigate('/');
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear errors when user starts typing
    if (passwordErrors[name]) {
      setPasswordErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    // Clear success message
    if (passwordSuccess) {
      setPasswordSuccess(false);
    }
  };

  const validatePasswordForm = (): { isValid: boolean; errors: { [key: string]: string } } => {
    const newErrors: { [key: string]: string } = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    } else if (passwordData.newPassword.length > 128) {
      newErrors.newPassword = 'Password is too long (maximum 128 characters)';
    }

    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setPasswordErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0, errors: newErrors };
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors, success, and notifications
    setPasswordErrors({});
    setPasswordSuccess(false);
    setNotification(null);
    
    const validationResult = validatePasswordForm();
    if (!validationResult.isValid) {
      // Show validation errors as notification
      const firstError = Object.values(validationResult.errors)[0];
      if (firstError) {
        setNotification({ message: firstError, type: 'error' });
      }
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await authAPI.updatePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      
      if (response.success) {
        setPasswordSuccess(true);
        setNotification({ message: 'Password updated successfully!', type: 'success' });
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        // Clear success message after 5 seconds
        setTimeout(() => {
          setPasswordSuccess(false);
        }, 5000);
      }
    } catch (error: unknown) {
      let errorMessage = 'Failed to update password. Please try again.';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string }; status?: number } };
        
        if (axiosError.response) {
          const status = axiosError.response.status;
          const message = axiosError.response.data?.message;
          
          if (status === 400) {
            errorMessage = message || 'Invalid request. Please check your input.';
          } else if (status === 401) {
            errorMessage = message || 'Current password is incorrect.';
          } else if (status === 404) {
            errorMessage = 'User not found. Please log in again.';
          } else if (status === 500) {
            errorMessage = 'Server error. Please try again later.';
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
      setPasswordErrors({ submit: errorMessage });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-card-wrapper">
          <ProfileCard
            name={userDetails.name}
            title={userDetails.role}
            handle={userDetails.rollNo}
            status={`Section ${userDetails.section}`}
            contactText="Dashboard"
            avatarUrl={avatarUrl}
            showUserInfo={true}
            enableTilt={true}
            enableMobileTilt={false}
            onContactClick={handleContactClick}
            onImageChange={handleImageChange}
            editable={true}
          />
        </div>

        <div className="profile-sections">
          {/* User Details Section */}
          <div className="profile-section">
            <div className="section-header">
              <h2 className="section-title">User Details</h2>
            </div>
            <div className="details-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name" className="label-heading label-big">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Name
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.name}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="class" className="label-heading label-bold">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Class
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.class}
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phoneNo" className="label-heading label-big">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Phone Number
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.phoneNo}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="email" className="label-heading label-bold">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Email
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.email}
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="collegeName" className="label-heading label-big label-bold">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      College Name
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.collegeName}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="section" className="label-heading">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Section
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.section}
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="rollNo" className="label-heading label-bold">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Roll Number
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.rollNo}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="role" className="label-heading label-big">
                    <ScrambledText
                      className="scrambled-text-heading"
                      duration={1.2}
                      speed={0.5}
                      scrambleChars=".:"
                    >
                      Role
                    </ScrambledText>
                  </label>
                  <div className="scrambled-text-wrapper">
                    {userDetails.role}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Change Password Section */}
          <div className="profile-section">
            <div className="section-header">
              <h2 className="section-title">Change Password</h2>
            </div>
            <form className="password-form" onSubmit={handleChangePassword}>
              <div className="form-group">
                <PasswordInput
                  id="currentPassword"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  className={passwordErrors.currentPassword ? 'error' : ''}
                  required
                  label="Current Password"
                />
                {passwordErrors.currentPassword && (
                  <span className="error-message">{passwordErrors.currentPassword}</span>
                )}
              </div>

              <div className="form-group">
                <PasswordInput
                  id="newPassword"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password (min 6 characters)"
                  className={passwordErrors.newPassword ? 'error' : ''}
                  required
                  label="New Password"
                />
                {passwordErrors.newPassword && (
                  <span className="error-message">{passwordErrors.newPassword}</span>
                )}
              </div>

              <div className="form-group">
                <PasswordInput
                  id="confirmPassword"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  className={passwordErrors.confirmPassword ? 'error' : ''}
                  required
                  label="Confirm New Password"
                />
                {passwordErrors.confirmPassword && (
                  <span className="error-message">{passwordErrors.confirmPassword}</span>
                )}
              </div>

              {passwordErrors.submit && (
                <div className="error-message" style={{ marginBottom: '1rem', display: 'block' }}>
                  {passwordErrors.submit}
                </div>
              )}

              {passwordSuccess && (
                <div className="success-message" style={{ marginBottom: '1rem', display: 'block', color: '#4caf50' }}>
                  Password updated successfully!
                </div>
              )}

              <div className="form-actions">
                <button type="submit" className="save-button" disabled={isChangingPassword}>
                  {isChangingPassword ? 'Updating Password...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default Profile;
