import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const StructuredEssayActivity = ({ data, onAnswerSubmit }) => {
  const [inputValue, setInputValue] = useState('');
  const [showResult, setShowResult] = useState(false);

  const keywords = Array.isArray(data.keywords) ? data.keywords : [];

  useEffect(() => {
    setInputValue('');
    setShowResult(false);
  }, [data]);

  const handleSubmit = () => {
    if (!inputValue.trim() || showResult) return;

    setShowResult(true);

    const words = inputValue.trim().split(/\s+/).filter(Boolean);
    const lowerText = inputValue.toLowerCase();
    const matchedKeywords = keywords.filter((kw) =>
      lowerText.includes(String(kw).toLowerCase())
    );

    const isCorrect =
      words.length >= 3 || (keywords.length > 0 && matchedKeywords.length >= 1);

    let feedback = isCorrect
      ? data.correctFeedback || 'Great thoughtful response!'
      : 'Try writing a full sentence explaining your thoughts!';

    if (isCorrect && data.expectedAnswer) {
      feedback = `${feedback} Model idea: ${data.expectedAnswer}`;
    }

    if (onAnswerSubmit) {
      onAnswerSubmit(isCorrect, feedback, inputValue.trim());
    }
  };

  return (
    <div className="activity-container structured-essay-activity">
      {/* 1. The Story / Passage */}
      {data.passage && (
        <div className="essay-passage glass-panel">
          <h3><AppIcon icon="twemoji:open-book" /> Read</h3>
          <p>{data.passage}</p>
        </div>
      )}

      {/* 2. The Question */}
      <div className="essay-question glass-panel">
        <h3><AppIcon icon="twemoji:thinking-face" /> Question</h3>
        <p>
          {data.icon && <AppIcon icon={data.icon} />}{' '}
          {data.question}
        </p>
        {keywords.length > 0 && (
          <div style={{ marginTop: '0.75rem', fontSize: '0.9rem', opacity: 0.9 }}>
            <strong>Key ideas to include:</strong> {keywords.join(', ')}
          </div>
        )}
      </div>

      {/* 3. The Input Area */}
      <div className="essay-input glass-panel">
        <h3><AppIcon icon="twemoji:writing-hand" /> Your Answer</h3>
        <textarea
          className={`large-text-input ${showResult ? 'correct' : ''}`}
          style={{ width: '100%', maxWidth: '100%', minHeight: '120px', resize: 'vertical' }}
          value={inputValue}
          onChange={(e) => !showResult && setInputValue(e.target.value)}
          placeholder="Type your response here... (Write 1-3 complete sentences)"
          disabled={showResult}
          autoFocus
        />
      </div>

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

export default StructuredEssayActivity;
