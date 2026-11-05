import React from 'react';
import MCQActivity from './MCQActivity';
import TrueFalseActivity from './TrueFalseActivity';
import FillInTheBlanksActivity from './FillInTheBlanksActivity';
import MatchingActivity from './MatchingActivity';
import SortingActivity from './SortingActivity';
import DragDropActivity from './DragDropActivity';
import HotspotActivity from './HotspotActivity';
import ShortAnswerActivity from './ShortAnswerActivity';
import StructuredEssayActivity from './StructuredEssayActivity';
import { AppIcon } from '../common/AppIcon/AppIcon';
import { getQuestionTypeMeta } from '../../services/AIService';
import './ActivityTypes.css';

// The ActivityRenderer acts as a switch, deciding which UI to show for every generated question type
const ActivityRenderer = ({ activity, onAnswerSubmit }) => {
  if (!activity) return null;

  const rawType = activity.rawActivityType || activity.activityType || 'MCQ';
  const meta = getQuestionTypeMeta(rawType);
  const questionKey = `${activity.id || ''}-${activity.question || ''}-${activity.activityType || ''}`;

  const renderQuestionBody = () => {
    switch (activity.activityType) {
      // Group 1: Multiple Choice & Scenario Styles
      case 'MCQ':
      case 'QUIZ':
      case 'APPLICATION':
      case 'APPLICATION_BASED':
      case 'TIMED_QUIZ':
      case 'POLL':
        return <MCQActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      // Group 2: True / False
      case 'TRUE_FALSE':
        return <TrueFalseActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      // Group 3: Text Input Styles
      case 'FILL_BLANKS':
      case 'FILL_BLANK':
        return <FillInTheBlanksActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'STRUCTURED_ESSAY':
      case 'ESSAY':
        return <StructuredEssayActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'SHORT_ANSWER':
      case 'CHALLENGE_QUIZ':
      case 'PROBLEM_SOLVING':
        return <ShortAnswerActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      // Group 4: Interactive Matching, Sorting, Ordering & Hotspot
      case 'MATCH_FOLLOWING':
      case 'MATCHING':
        if (Array.isArray(activity.leftItems) && activity.leftItems.length > 0) {
          return <MatchingActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;
        }
        return <SortingActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'SORTING':
        return <SortingActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'DRAG_DROP':
        return <DragDropActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'HOTSPOT':
        return <HotspotActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      default:
        return (
          <div className="unsupported-activity glass-panel">
            <h3>Oops! {activity.activityType} UI is under construction <AppIcon icon="twemoji:construction" /></h3>
            <p>Please check back later!</p>
          </div>
        );
    }
  };

  return (
    <div className="activity-renderer-shell">
      <div className="activity-type-pill-row">
        <span
          className="activity-type-pill"
          style={{ borderColor: meta.color, background: `${meta.color}26` }}
        >
          <AppIcon icon={meta.icon} /> {activity.typeLabel || meta.label}
        </span>
      </div>
      {renderQuestionBody()}
    </div>
  );
};

export default ActivityRenderer;
