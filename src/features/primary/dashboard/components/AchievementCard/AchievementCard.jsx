import React from 'react';
import { useNavigate } from 'react-router-dom';
import { OCEAN_STAGES } from '../../../activity-map/oceanStages';

const AchievementCard = ({ badges = [] }) => {
  const navigate = useNavigate();
  const byId = {};
  (Array.isArray(badges) ? badges : []).forEach((b) => {
    if (b?.id) byId[b.id] = b;
  });

  const stageBadges = OCEAN_STAGES.map((stage) => {
    const matched = byId[stage.rewardBadgeId];
    return {
      ...stage,
      earned: Boolean(matched?.earned)
    };
  });
  const earnedCount = stageBadges.filter((b) => b.earned).length;

  return (
    <div className="achievements-section ocean-card batches-card">
      <div className="card-header batches-card-header">
        <div>
          <h3>My Batches</h3>
          <span className="batches-subtitle">5-Stage Activity Map Rewards</span>
        </div>
        <button
          type="button"
          className="badge-view-all-btn"
          onClick={() => navigate('/progress')}
        >
          {earnedCount}/{stageBadges.length} Earned →
        </button>
      </div>

      <div className="batch-journey" aria-label="Five ocean batches from the Activity Map">
        {stageBadges.map((stage) => (
          <article
            key={stage.stageKey}
            className={`batch-stage-card ${stage.rewardTier} ${stage.earned ? 'is-active' : 'is-locked'}`}
            title={`Stage ${stage.stageNumber} – ${stage.shortTitle}: ${stage.rewardName}`}
          >
            <img src={stage.image} alt={stage.rewardName} className="batch-stage-image" />
            <h4>{stage.rewardName}</h4>
            <p>Stage {stage.stageNumber} &ndash; {stage.shortTitle}</p>
            <span className={`batch-status-chip ${stage.earned ? 'unlocked' : 'locked'}`}>
              {stage.earned ? 'Unlocked' : 'Locked'}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
};

export default AchievementCard;
