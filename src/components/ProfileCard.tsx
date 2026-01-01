import { useState, useRef, useEffect } from 'react';
import './ProfileCard.css';

interface ProfileCardProps {
  name: string;
  title: string;
  handle?: string;
  status?: string;
  contactText?: string;
  avatarUrl?: string;
  showUserInfo?: boolean;
  enableTilt?: boolean;
  enableMobileTilt?: boolean;
  onContactClick?: () => void;
  onImageChange?: (imageUrl: string) => void;
  editable?: boolean;
}

const ProfileCard = ({
  name,
  title,
  handle,
  status = 'Online',
  contactText = 'Contact Me',
  avatarUrl,
  showUserInfo = true,
  enableTilt = true,
  enableMobileTilt = false,
  onContactClick,
  onImageChange,
  editable = false,
}: ProfileCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tiltStyle, setTiltStyle] = useState({});
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState(avatarUrl || '');

  useEffect(() => {
    if (!enableTilt || (!enableMobileTilt && window.innerWidth < 768)) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!cardRef.current) return;

      const card = cardRef.current;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = (y - centerY) / 10;
      const rotateY = (centerX - x) / 10;

      setTiltStyle({
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`,
      });
    };

    const handleMouseLeave = () => {
      setTiltStyle({
        transform: 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)',
      });
    };

    const card = cardRef.current;
    if (card) {
      card.addEventListener('mousemove', handleMouseMove);
      card.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (card) {
        card.removeEventListener('mousemove', handleMouseMove);
        card.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [enableTilt, enableMobileTilt]);

  useEffect(() => {
    setCurrentAvatarUrl(avatarUrl || '');
  }, [avatarUrl]);

  const handleImageClick = () => {
    if (editable && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        setCurrentAvatarUrl(imageUrl);
        if (onImageChange) {
          onImageChange(imageUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      ref={cardRef}
      className="profile-card"
      style={tiltStyle}
    >
      <div className="profile-card-content">
        <div className="profile-card-header">
          <div className="avatar-container">
            {currentAvatarUrl ? (
              <img
                src={currentAvatarUrl}
                alt={name}
                className={`profile-avatar ${editable ? 'editable' : ''}`}
                onClick={handleImageClick}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name) + '&background=ffffff&color=000000&size=200';
                }}
              />
            ) : (
              <div 
                className={`profile-avatar-placeholder ${editable ? 'editable' : ''}`}
                onClick={handleImageClick}
              >
                {name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
            )}
            {editable && (
              <>
                <div className="avatar-edit-overlay">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                />
              </>
            )}
          </div>
          {status && (
            <div className="profile-status">
              {status}
            </div>
          )}
        </div>

        {showUserInfo && (
          <div className="profile-card-info">
            <h2 className="profile-name">{name}</h2>
            <p className="profile-title">{title}</p>
            {handle && (
              <p className="profile-handle">{handle}</p>
            )}
          </div>
        )}

        {onContactClick && (
          <button
            className="profile-contact-button"
            onClick={onContactClick}
          >
            {contactText}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProfileCard;

