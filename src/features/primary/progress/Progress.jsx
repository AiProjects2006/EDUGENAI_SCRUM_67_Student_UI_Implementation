import React, { useEffect } from 'react';
import { useProgress } from '../../../context/ProgressContext';
import { useOceanAudio } from '../../../context/AudioContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './Progress.css';

const Progress = () => {
  const { progress } = useProgress();
  const { triggerMascotVoice } = useOceanAudio();

  const badges = progress.badges || [];
  const earnedCount = badges.filter((b) => b.earned).length;
  const mapScores = Object.values(progress.completedMapActivities || {}).sort(
    (a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0)
  );

  useEffect(() => {
    triggerMascotVoice("Let's look at your amazing progress and unlocked batches! Keep swimming forward!");
  }, [triggerMascotVoice]);

  return (
    <div className="progress-page">
      <div className="progress-header glass-panel">
        <h2>My Progress & Batches <AppIcon icon="twemoji:chart-increasing" /></h2>
        <p>Complete Content Creator Activity Map exercises, score 40%+, and collect every batch!</p>
      </div>

      <div className="progress-stats-row">
        <div className="stat-card glass-panel">
          <div className="stat-icon"><AppIcon icon="twemoji:world-map" /></div>
          <div className="stat-info">
            <h4>Map Activities Passed</h4>
            <p>{progress.mapActivitiesDone || 0}</p>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon"><AppIcon icon="twemoji:star" /></div>
          <div className="stat-info">
            <h4>Stars Earned</h4>
            <p>{progress.starsEarned || 0}</p>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon"><AppIcon icon="twemoji:direct-hit" /></div>
          <div className="stat-info">
            <h4>Average Score</h4>
            <p>{Math.round(Number(progress.averageScore || 0))}%</p>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon"><AppIcon icon="twemoji:trophy" /></div>
          <div className="stat-info">
            <h4>Batches Unlocked</h4>
            <p>{earnedCount}/{badges.length}</p>
          </div>
        </div>
      </div>

      <div className="progress-sections">
        <div className="progress-section glass-panel">
          <h3>Subject Mastery</h3>
          <div className="subject-progress">
            {Object.entries(progress.subjectProgress || {}).map(([subject, details]) => (
              <div className="sub-prog-item" key={subject}>
                <div className="prog-label">
                  <span>{subject}</span>
                  <span>{Math.round(Number(details.percentage || 0))}%</span>
                </div>
                <div className="prog-bar">
                  <div
                    className="fill"
                    style={{ width: `${Math.min(100, Math.round(Number(details.percentage || 0)))}%`, background: details.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="progress-section glass-panel">
          <h3>My Batches & Badges ({earnedCount}/{badges.length}) <AppIcon icon="twemoji:trophy" /></h3>
          <div className="badges-grid progress-badges-grid">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`badge-item ${badge.tier || 'bronze'} ${badge.earned ? 'earned' : 'locked'}`}
              >
                <span className="icon">
                  {badge.image ? (
                    <img src={badge.image} alt={badge.name} className="badge-img" />
                  ) : typeof badge.icon === 'string' && badge.icon.startsWith('twemoji:') ? (
                    <AppIcon icon={badge.icon} />
                  ) : (
                    badge.icon
                  )}
                </span>
                <p className="badge-title">{badge.name}</p>
                <small className="badge-req">{badge.requirement}</small>
                <span className={`badge-pill ${badge.earned ? 'unlocked' : 'pending'}`}>
                  {badge.earned ? 'Earned' : 'Locked'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="progress-section glass-panel">
          <h3>Activity Map Scores (Content Creator Activities) <AppIcon icon="twemoji:memo" /></h3>
          {mapScores.length === 0 ? (
            <p style={{ opacity: 0.85, textAlign: 'center', padding: '1rem 0' }}>
              No Activity Map exercises scored yet. Open a course module's Activity Map to begin!
            </p>
          ) : (
            <div className="scored-activities-list">
              {mapScores.map((item) => (
                <div key={item.activityId} className="scored-activity-row">
                  <div className="scored-act-main">
                    <strong>{item.title}</strong>
                    <span>
                      {Array(Math.max(0, item.stars || 0)).fill().map((_, i) => (
                        <AppIcon key={i} icon="twemoji:star" />
                      ))}
                      {item.tierBadge?.label ? ` • ${item.tierBadge.label}` : ''}
                    </span>
                  </div>
                  <div className="scored-act-right">
                    <span className="scored-pct-badge">{item.percentage}%</span>
                    {item.tierBadge?.icon && (
                      <span className="scored-medal-icon" title={item.tierBadge.label}>
                        <AppIcon icon={item.tierBadge.icon} />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Progress;
