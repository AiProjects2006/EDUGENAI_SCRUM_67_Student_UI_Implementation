import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const evaluateOpenAnswer = (rawInput, data) => {
  const student = String(rawInput || '').trim().toLowerCase();
  if (!student) return false;

  const target = String(data.correctAnswer || data.expectedAnswer || '').trim().toLowerCase();
  if (target && student === target) return true;

  // Numeric match (e.g., "12" vs "12 apples" when target is "12")
  const studentNums = student.match(/-?\d+(\.\d+)?/g);
  const targetNums = target.match(/-?\d+(\.\d+)?/g);
  if (
    targetNums &&
    targetNums.length === 1 &&
    target.replace(/-?\d+(\.\d+)?/g, '').trim().length <= 12 &&
    studentNums &&
    studentNums.includes(targetNums[0])
  ) {
    return true;
  }

  // Substring containment for concise expected concepts
  if (target && target.length >= 3 && target.length <= 40 && student.includes(target)) {
    return true;
  }

  // Keyword matching for multi-word short answer & problem solving
  const keywords = Array.isArray(data.keywords)
    ? data.keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
    : [];
  if (keywords.length > 0) {
    const hits = keywords.filter((kw) => student.includes(kw));
    if (hits.length >= Math.max(1, Math.ceil(keywords.length * 0.5))) {
      return true;
    }
  }

  return false;
};

const ShortAnswerActivity = ({ data, onAnswerSubmit }) => {
  const [inputValue, setInputValue] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);

  const solutionSteps = Array.isArray(data.solutionSteps) ? data.solutionSteps : [];

  useEffect(() => {
    setInputValue('');
    setShowResult(false);
    setWasCorrect(false);
  }, [data]);

  const handleSubmit = () => {
    if (!inputValue.trim() || showResult) return;
    const isCorrect = evaluateOpenAnswer(inputValue, data);
    setWasCorrect(isCorrect);
    setShowResult(true);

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

  return (
    <div className="activity-container short-answer-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      <div className="short-answer-input-container">
        <input
          type="text"
          className={`large-text-input ${showResult ? (wasCorrect ? 'correct' : 'wrong') : ''}`}
          value={inputValue}
          onChange={(e) => !showResult && setInputValue(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type your answer here..."
          disabled={showResult}
          autoFocus
        />
      </div>

      {showResult && solutionSteps.length > 0 && (
        <div className="solution-steps-box glass-panel">
          <h4><AppIcon icon="twemoji:abacus" /> Step-by-Step Solution</h4>
          <ol>
            {solutionSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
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

export default ShortAnswerActivity;
