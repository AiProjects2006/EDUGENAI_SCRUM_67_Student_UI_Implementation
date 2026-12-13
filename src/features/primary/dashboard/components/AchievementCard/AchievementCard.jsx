import React from 'react';
import { OCEAN_STAGES } from '../../../activity-map/oceanStages';

const AchievementCard = () => {
  const stageBadges = OCEAN_STAGES;

  return (
    <div className="achievements-section ocean-card batches-card">
      <div className="card-header batches-card-header">
        <div>
          <h3>Batches You Can Earn From Each Course</h3>
          <span className="batches-subtitle">5-Stage Activity Map Rewards</span>
        </div>

      </div>

      <div className="batch-journey" aria-label="Five ocean batches from the Activity Map">
        {stageBadges.map((stage) => (
          <article
            key={stage.stageKey}
            className={`batch-stage-card ${stage.rewardTier} is-active`}
            title={`Stage ${stage.stageNumber} – ${stage.shortTitle}: ${stage.rewardName}`}
          >
            <img src={stage.image} alt={stage.rewardName} className="batch-stage-image" />
            <h4>{stage.rewardName}</h4>
            <p>Stage {stage.stageNumber} &ndash; {stage.shortTitle}</p>
          </article>
        ))}
      </div>
    </div>
  );
};

export default AchievementCard;
