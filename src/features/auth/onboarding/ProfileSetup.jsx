import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OceanBackground from '../../../components/layout/OceanBackground/OceanBackground';
import { useUser } from '../../../context/UserContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './ProfileSetup.css';

const ProfileSetup = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useUser();
  const [dob, setDob] = useState(user?.dob || '');
  const [calculatedGrade, setCalculatedGrade] = useState('');
  const [gradeNumber, setGradeNumber] = useState(null);
  const [ageError, setAgeError] = useState('');
  const [formError, setFormError] = useState('');
  
  // Connect context fields
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || user?.contactNumber || '');
  const [location, setLocation] = useState(user?.city || user?.location || '');
  const [showDropdown, setShowDropdown] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || 'twemoji:boy');

  useEffect(() => {
    if (user?.fullName && !fullName) setFullName(user.fullName);
    if (user?.email && !email) setEmail(user.email);
    if (user?.dob && !dob) {
      setDob(user.dob);
      calculateGrade(user.dob);
    }
    if (user?.city && !location) setLocation(user.city);
    if (user?.avatar && avatarUrl === 'twemoji:boy') setAvatarUrl(user.avatar);
  }, [user]);

  const locationsList = [
    "Colombo, Sri Lanka",
    "Kandy, Sri Lanka",
    "Galle, Sri Lanka",
    "Jaffna, Sri Lanka",
    "Negombo, Sri Lanka",
    "Matara, Sri Lanka",
    "Kurunegala, Sri Lanka",
    "Anuradhapura, Sri Lanka",
    "Batticaloa, Sri Lanka",
    "Badulla, Sri Lanka",
    "Gampaha, Sri Lanka",
    "Kalutara, Sri Lanka"
  ];

  const calculateGrade = (dateString) => {
    if (!dateString) {
      setAgeError('');
      setCalculatedGrade('');
      setGradeNumber(null);
      return;
    }
    
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 7 || age > 18) {
      setAgeError('Please select a valid birth date (Ages 7 - 18).');
      setCalculatedGrade('');
      setGradeNumber(null);
      return;
    } else {
      setAgeError('');
    }
    
    // Suggested grade based on age: age 8 -> Grade 3, age 9 -> Grade 4, age 10 -> Grade 5, etc.
    let grade = age - 5;
    if (grade < 3) grade = 3;
    if (grade > 5) grade = 5;
    
    setCalculatedGrade(`Grade ${grade}`);
    setGradeNumber(grade);
  };

  const handleDobChange = (e) => {
    const val = e.target.value;
    setDob(val);
    setFormError('');
    calculateGrade(val);
  };

  const handleComplete = (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!dob) {
      setFormError('Please select your Date of Birth.');
      return;
    }

    if (ageError) {
      setFormError(ageError);
      return;
    }

    if (!location.trim()) {
      setFormError('Please enter or select your City & Country.');
      return;
    }
    
    const finalGrade = calculatedGrade || (user?.grade || 'Grade 3');
    const finalAvatar = avatarUrl || 'twemoji:boy';
    
    updateUser({
      fullName: fullName.trim() || user?.fullName || 'New Explorer',
      email: email.trim() || user?.email || '',
      phone: phone.trim() || '',
      dob: dob,
      city: location.trim(),
      location: location.trim(),
      grade: finalGrade,
      avatar: finalAvatar
    });

    // Step 2 -> Navigate to Grade Selecting Page
    navigate('/grade-select');
  };

  return (
    <div className="profile-setup-page">
      <OceanBackground />
      <div className="id-badge-card glass-panel">
        <div className="badge-header">
          <h2><AppIcon icon="mdi:anchor" /> Captain's ID Badge</h2>
          <p>Tell us your Birthday & City to calibrate your ocean learning quest!</p>
        </div>

        {formError && (
          <div className="setup-error-banner">
            {formError}
          </div>
        )}
        
        <form onSubmit={handleComplete} className="badge-form">
          <div className="avatar-section">
            <div className="badge-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4.5rem', marginBottom: '8px' }}>
              <AppIcon icon={avatarUrl || 'twemoji:boy'} />
            </div>

            <p style={{ margin: '4px 0 10px 0', fontSize: '0.9rem', color: 'var(--aqua)', fontWeight: 'bold' }}>
              Pick Your Explorer Avatar:
            </p>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              {['twemoji:boy', 'twemoji:girl', 'twemoji:turtle', 'twemoji:dolphin', 'twemoji:octopus'].map((icon) => (
                <div
                  key={icon}
                  onClick={() => setAvatarUrl(icon)}
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '26px',
                    cursor: 'pointer',
                    border: avatarUrl === icon ? '3px solid #00f2fe' : '2px solid transparent',
                    boxShadow: avatarUrl === icon ? '0 0 10px rgba(0, 242, 254, 0.4)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                  <AppIcon icon={icon} />
                </div>
              ))}
            </div>
          </div>

          <div className="form-grid">
            <div className="input-group">
              <label>Full Name</label>
              <input 
                type="text" 
                placeholder="Captain's Name" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required 
              />
            </div>
            
            <div className="input-group">
              <label>Email Contact</label>
              <input 
                type="email" 
                placeholder="Email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            
            <div className="input-group">
              <label>Contact Number</label>
              <input 
                type="tel" 
                placeholder="Phone Number" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="[\+]?[0-9\s\-\(\)]{7,15}"
                title="Please enter a valid phone number (7-15 characters)"
              />
            </div>
            
            <div className="input-group dob-group">
              <label>Date of Birth (Birthday) *</label>
              <input 
                type="date" 
                value={dob} 
                onChange={handleDobChange} 
                required 
              />
              {ageError && <span style={{ color: '#ef476f', fontSize: '0.85rem', marginTop: '5px', display: 'block', fontWeight: 'bold' }}>{ageError}</span>}
              {!ageError && calculatedGrade && <span className="grade-badge-hint">Suggested: {calculatedGrade}</span>}
            </div>
            
            <div className="input-group location-group" style={{ position: 'relative', gridColumn: 'span 2' }}>
              <label>City & Country *</label>
              <input 
                type="text" 
                placeholder="E.g., Colombo, Sri Lanka" 
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setFormError('');
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                required 
              />
              {showDropdown && location && (
                <ul className="location-dropdown">
                  {locationsList
                    .filter(loc => loc.toLowerCase().includes(location.toLowerCase()))
                    .map((loc, index) => (
                      <li 
                        key={index} 
                        onClick={() => {
                          setLocation(loc);
                          setShowDropdown(false);
                        }}
                      >
                        {loc}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
          
          <button type="submit" className="btn-success submit-badge">
            Save & Choose Grade <AppIcon icon="twemoji:right-arrow" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
