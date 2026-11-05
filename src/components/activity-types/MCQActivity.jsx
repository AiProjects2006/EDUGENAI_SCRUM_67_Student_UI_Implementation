import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const MCQActivity = ({ data, onAnswerSubmit }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);

  const options = Array.isArray(data.options) ? data.options : [];
  const hasOptions = options.length > 0;

  useEffect(() => {
    setSelectedOption(null);
    setTextAnswer('');
    setShowResult(false);
  }, [data]);

  const handleOptionClick = (option) => {
    if (showResult) return; // Prevent clicking after submitting
    setSelectedOption(option);
  };

  const handleSubmit = () => {
    const answerValue = hasOptions ? selectedOption : textAnswer.trim();
    if (!answerValue || showResult) return;

    setShowResult(true);

    let isCorrect = false;
    let feedback = data.incorrectFeedback;

    if (data.activityType === 'POLL' || data.rawActivityType === 'POLL') {
      isCorrect = true; // Always true for score purposes so we don't penalize them
      feedback = data.correctFeedback || 'Thanks for voting!';
    } else if (hasOptions) {
      isCorrect =
        String(answerValue).trim().toLowerCase() ===
        String(data.correctAnswer || '').trim().toLowerCase();
      feedback = isCorrect ? data.correctFeedback : data.incorrectFeedback;
    } else {
      const normalized = answerValue.toLowerCase();
      const target = String(data.correctAnswer || data.expectedAnswer || '').trim().toLowerCase();
      const keywords = Array.isArray(data.keywords) ? data.keywords : [];
      const matchedKeywords = keywords.filter((kw) =>
        normalized.includes(String(kw).toLowerCase())
      );
      isCorrect =
        (target && (normalized === target || normalized.includes(target))) ||
        (keywords.length > 0 && matchedKeywords.length >= Math.ceil(keywords.length * 0.5)) ||
        normalized.split(/\s+/).length >= 4;
      feedback = isCorrect ? data.correctFeedback : data.incorrectFeedback;
    }

    // Call the parent's submit function so the player can update score/progress
    if (onAnswerSubmit) {
      onAnswerSubmit(isCorrect, feedback, answerValue);
    }
  };

  return (
    <div className="activity-container mcq-activity">
      {data.scenario && (
        <div className="scenario-callout glass-panel">
          <div className="scenario-callout-header">
            <AppIcon icon="twemoji:light-bulb" /> Real-World Scenario
          </div>
          <p>{data.scenario}</p>
        </div>
      )}

      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      {hasOptions ? (
        <div className="mcq-options-grid">
          {options.map((option, index) => {
            const isCorrectOpt =
              String(option).trim().toLowerCase() ===
              String(data.correctAnswer || '').trim().toLowerCase();
            let className = 'mcq-option glass-panel ';
            if (selectedOption === option) className += 'selected ';
            if (showResult) {
              if (data.activityType === 'POLL' || data.rawActivityType === 'POLL') {
                if (selectedOption === option) className += 'correct-answer ';
              } else {
                if (isCorrectOpt) className += 'correct-answer ';
                if (selectedOption === option && !isCorrectOpt) className += 'wrong-answer ';
              }
            }

            return (
              <div
                key={index}
                className={className}
                onClick={() => handleOptionClick(option)}
              >
                {option}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="short-answer-input-container">
          <textarea
            className={`large-text-input ${showResult ? 'correct' : ''}`}
            style={{ minHeight: '90px', resize: 'vertical' }}
            value={textAnswer}
            onChange={(e) => !showResult && setTextAnswer(e.target.value)}
            placeholder="Write how you would apply what you learned..."
            disabled={showResult}
          />
        </div>
      )}

      <div className="activity-actions">
        <button
          className="btn-primary"
          disabled={(hasOptions ? !selectedOption : !textAnswer.trim()) || showResult}
          onClick={handleSubmit}
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
};

export default MCQActivity;
