import React from 'react';
import { OCEAN_STAGES } from '../../../activity-map/oceanStages';

const AchievementCard = () => {
  return (
    <div className="achievements-section ocean-card batches-card">
      <div className="card-header batches-card-header">
        <h3>Batches you can earn</h3>
      </div>

      <div className="batch-journey" aria-label="Five ocean batches you can earn">
        {OCEAN_STAGES.map((stage) => (
            <article
              key={stage.stageKey}
              className={`batch-stage-card ${stage.rewardTier} is-active`}
            >
              <img src={stage.image} alt="" className="batch-stage-image" />
              <h4>{stage.rewardName}</h4>
              <p>
                Complete Stage {stage.stageNumber} &ndash; {stage.shortTitle} (40%+)
              </p>
            </article>
        ))}
      </div>
    </div>
  );
};

export default AchievementCard;
