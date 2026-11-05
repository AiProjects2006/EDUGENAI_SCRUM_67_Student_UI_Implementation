import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const FillInTheBlanksActivity = ({ data, onAnswerSubmit }) => {
  const [inputValue, setInputValue] = useState('');
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    setInputValue('');
    setShowResult(false);
  }, [data]);

  const checkCorrect = (val) => {
    const cleanVal = String(val || '').trim().toLowerCase();
    const cleanTarget = String(data.correctAnswer || '').trim().toLowerCase();
    return Boolean(cleanVal && cleanTarget && cleanVal === cleanTarget);
  };

  const handleSubmit = () => {
    if (!inputValue.trim() || showResult) return;

    setShowResult(true);
    const isCorrect = checkCorrect(inputValue);

    if (onAnswerSubmit) {
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        inputValue.trim()
      );
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !showResult && inputValue.trim()) {
      handleSubmit();
    }
  };

  const rawQuestion = String(data.question || '');
  const hasBlankToken = /_{3,}/.test(rawQuestion);
  const parts = hasBlankToken ? rawQuestion.split(/_{3,}/) : [rawQuestion];
  const isCorrectNow = checkCorrect(inputValue);

  return (
    <div className="activity-container fill-blanks-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            {part}
            {hasBlankToken && index < parts.length - 1 && (
              <input
                type="text"
                className={`blank-input ${showResult ? (isCorrectNow ? 'correct' : 'wrong') : ''}`}
                value={inputValue}
                onChange={(e) => !showResult && setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="type here..."
                disabled={showResult}
                autoFocus={index === 0}
              />
            )}
          </React.Fragment>
        ))}
      </h2>

      {!hasBlankToken && (
        <div className="short-answer-input-container">
          <input
            type="text"
            className={`blank-input ${showResult ? (isCorrectNow ? 'correct' : 'wrong') : ''}`}
            style={{ width: '240px' }}
            value={inputValue}
            onChange={(e) => !showResult && setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="type missing word..."
            disabled={showResult}
            autoFocus
          />
        </div>
      )}

      <div className="activity-actions">
        <button
          className="btn-primary"
          disabled={!inputValue.trim() || showResult}
          onClick={handleSubmit}
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
};

export default FillInTheBlanksActivity;
