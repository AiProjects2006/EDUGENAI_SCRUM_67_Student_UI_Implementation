import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../../context/UserContext';
import OceanBackground from '../../../components/layout/OceanBackground/OceanBackground';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './Onboarding.css';

const Onboarding = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useUser();

  const handleGradeSelect = (grade) => {
    updateUser({ grade: `Grade ${grade}` });
    // Step 3 -> Directly enter the student dashboard
    navigate('/dashboard');
  };

  const grades = [
    { level: 3, icon: 'twemoji:dolphin', desc: 'Primary Basics & Numbers' },
    { level: 4, icon: 'twemoji:turtle', desc: 'Intermediate Math & Science' },
    { level: 5, icon: 'twemoji:octopus', desc: 'Advanced Explorer & Quizzes' }
  ];

  const suggestedGradeStr = user?.grade || 'Grade 4';
  const suggestedNumber = parseInt(suggestedGradeStr.replace(/[^0-9]/g, ''), 10) || 4;

  return (
    <div className="onboarding-page">
      <OceanBackground />
      <div className="onboarding-header glass-panel">
        <h2>Choose Your Grade Level</h2>
        <p>
          Select your grade to personalize your underwater learning quests and curriculum.
          {user?.dob && <span> (Calculated from your birthday: <strong>{suggestedGradeStr}</strong>)</span>}
        </p>
      </div>

      <div className="grade-cards">
        {grades.map((item) => {
          const isSuggested = item.level === suggestedNumber;
          return (
            <div 
              key={item.level} 
              className={`grade-card glass-panel ${isSuggested ? 'recommended' : ''}`}
              onClick={() => handleGradeSelect(item.level)}
              title={`Click to select Grade ${item.level} and enter Dashboard`}
            >
              {isSuggested && (
                <span className="recommended-badge">
                  ⭐ Recommended
                </span>
              )}
              <h3>Grade {item.level}</h3>
              <div className="grade-illustration">
                <AppIcon icon={item.icon} />
              </div>
              <p className="grade-subtext">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="onboarding-actions">
        <button 
          type="button" 
          className="btn-secondary" 
          onClick={() => navigate('/profile-setup')}
          style={{ padding: '10px 22px', fontSize: '0.95rem' }}
        >
          ← Back to Birthday & City
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
