import React from 'react';
import MCQActivity from './MCQActivity';
import TrueFalseActivity from './TrueFalseActivity';
import FillInTheBlanksActivity from './FillInTheBlanksActivity';
import SortingActivity from './SortingActivity';
import DragDropActivity from './DragDropActivity';
import HotspotActivity from './HotspotActivity';
import ShortAnswerActivity from './ShortAnswerActivity';
import StructuredEssayActivity from './StructuredEssayActivity';
import { AppIcon } from '../common/AppIcon/AppIcon';
import './ActivityTypes.css';

// The ActivityRenderer acts as a switch, deciding which UI to show
const ActivityRenderer = ({ activity, onAnswerSubmit }) => {
  if (!activity) return null;

  switch (activity.activityType) {
    // Group 1: Multiple Choice Styles
    case 'MCQ':
    case 'QUIZ':
    case 'APPLICATION': 
    case 'TIMED_QUIZ': 
    case 'POLL':
      return <MCQActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;
      
    // Group 2: True / False
    case 'TRUE_FALSE':
      return <TrueFalseActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;
      
    // Group 3: Text Input Styles
    case 'FILL_BLANKS':
      return <FillInTheBlanksActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;
      
    case 'STRUCTURED_ESSAY':
      return <StructuredEssayActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;

<<<<<<< Updated upstream
    case 'SHORT_ANSWER':
    case 'CHALLENGE_QUIZ':
    case 'PROBLEM_SOLVING':
      return <ShortAnswerActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;
=======
  const renderQuestionBody = () => {
    switch (activity.activityType) {
      // Group 1: Multiple Choice & Scenario Styles
      case 'MCQ':
      case 'APPLICATION':
      case 'APPLICATION_BASED':
        if (Array.isArray(activity.options) && activity.options.length > 0) {
          return <MCQActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;
        }
        return <StructuredEssayActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'POLL':
        return <MCQActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;
>>>>>>> Stashed changes

    // Group 4: Interactive / Drag and Drop
    case 'SORTING':
    case 'MATCH_FOLLOWING': // Fallback Match to Sorting for now
      return <SortingActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;
      
    case 'DRAG_DROP':
      return <DragDropActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;
      
    case 'HOTSPOT':
      return <HotspotActivity data={activity} onAnswerSubmit={onAnswerSubmit} />;

<<<<<<< Updated upstream
    default:
      return (
        <div className="unsupported-activity glass-panel">
          <h3>Oops! {activity.activityType} UI is under construction <AppIcon icon="twemoji:construction" /></h3>
          <p>Please check back later!</p>
        </div>
      );
  }
=======
      // Group 3: Text Input Styles
      case 'FILL_BLANKS':
      case 'FILL_BLANK':
        return <FillInTheBlanksActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;

      case 'SHORT_ANSWER':
      case 'PROBLEM_SOLVING':
        if (Array.isArray(activity.options) && activity.options.length > 0) {
          return <MCQActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;
        }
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
        if (Array.isArray(activity.categories) && activity.categories.length > 0 && Array.isArray(activity.items) && activity.items.length > 0) {
          return <SortingActivity key={questionKey} data={activity} onAnswerSubmit={onAnswerSubmit} />;
        }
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
>>>>>>> Stashed changes
};

export default ActivityRenderer;
