import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const PAIR_COLORS = [
  { bg: 'rgba(59, 130, 246, 0.28)', border: '#60a5fa', badge: '#2563eb' },
  { bg: 'rgba(16, 185, 129, 0.28)', border: '#34d399', badge: '#059669' },
  { bg: 'rgba(245, 158, 11, 0.28)', border: '#fbbf24', badge: '#d97706' },
  { bg: 'rgba(236, 72, 153, 0.28)', border: '#f472b6', badge: '#db2777' },
  { bg: 'rgba(168, 85, 247, 0.28)', border: '#c084fc', badge: '#7c3aed' }
];

const shuffleRight = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const MatchingActivity = ({ data, onAnswerSubmit }) => {
  const leftItems = Array.isArray(data.leftItems) ? data.leftItems : [];
  const rawRightItems = Array.isArray(data.rightItems) ? data.rightItems : [];
  const answerMap = data.matchingAnswers || {};

  const [shuffledRight, setShuffledRight] = useState([]);
  const [selectedLeftId, setSelectedLeftId] = useState(null);
  // pairs maps leftId -> rightId
  const [pairs, setPairs] = useState({});
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    setShuffledRight(shuffleRight(rawRightItems));
    setSelectedLeftId(null);
    setPairs({});
    setShowResult(false);
  }, [data]);

  const handleLeftClick = (leftId) => {
    if (showResult) return;
    if (pairs[leftId]) {
      const next = { ...pairs };
      delete next[leftId];
      setPairs(next);
      setSelectedLeftId(leftId);
      return;
    }
    setSelectedLeftId(selectedLeftId === leftId ? null : leftId);
  };

  const handleRightClick = (rightId) => {
    if (showResult) return;
    const existingLeft = Object.keys(pairs).find((lId) => pairs[lId] === rightId);

    if (!selectedLeftId) {
      if (existingLeft) {
        const next = { ...pairs };
        delete next[existingLeft];
        setPairs(next);
      }
      return;
    }

    const next = { ...pairs };
    if (existingLeft) {
      delete next[existingLeft];
    }
    next[selectedLeftId] = rightId;
    setPairs(next);
    setSelectedLeftId(null);
  };

  const getPairIndexForLeft = (leftId) => {
    const keys = leftItems.map((l) => String(l.id)).filter((id) => pairs[id]);
    return keys.indexOf(String(leftId));
  };

  const getLeftForRight = (rightId) => {
    return Object.keys(pairs).find((lId) => pairs[lId] === String(rightId)) || null;
  };

  const allMatched = leftItems.length > 0 && Object.keys(pairs).length === leftItems.length;

  const handleSubmit = () => {
    if (!allMatched || showResult) return;
    setShowResult(true);

    const isCorrect = leftItems.every((l) => {
      const lId = String(l.id);
      return String(pairs[lId]) === String(answerMap[lId]);
    });

    const rightLookup = {};
    rawRightItems.forEach((r) => {
      rightLookup[String(r.id)] = r.text;
    });

    const summary = leftItems
      .map((l) => `${l.text} → ${rightLookup[pairs[String(l.id)]] || '?'}`)
      .join('; ');

    if (onAnswerSubmit) {
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        summary
      );
    }
  };

  return (
    <div className="activity-container matching-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      <p className="activity-helper-text">
        {selectedLeftId
          ? 'Now click the matching description on the right!'
          : 'Click an item on the left, then click its match on the right (click a paired item to unpair).'}
      </p>

      <div className="matching-columns">
        <div className="matching-col">
          <h4 className="matching-col-title">Concepts / Terms</h4>
          {leftItems.map((item, idx) => {
            const lId = String(item.id);
            const pairedRightId = pairs[lId];
            const pairIdx = getPairIndexForLeft(lId);
            const palette = pairIdx >= 0 ? PAIR_COLORS[pairIdx % PAIR_COLORS.length] : null;
            const isSelected = selectedLeftId === lId;
            const isPairCorrect = showResult && String(pairedRightId) === String(answerMap[lId]);

            return (
              <div
                key={lId}
                className={`matching-card glass-panel ${isSelected ? 'active-pick' : ''} ${showResult ? (isPairCorrect ? 'correct-answer' : 'wrong-answer') : ''}`}
                style={!showResult && palette ? { background: palette.bg, borderColor: palette.border } : undefined}
                onClick={() => handleLeftClick(lId)}
              >
                <span className="matching-index">{idx + 1}.</span>
                <span className="matching-text">{item.text}</span>
                {pairedRightId && (
                  <span
                    className="matching-pair-pill"
                    style={{ background: showResult ? (isPairCorrect ? '#16a34a' : '#dc2626') : palette?.badge }}
                  >
                    #{pairIdx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="matching-col">
          <h4 className="matching-col-title">Matches / Meanings</h4>
          {shuffledRight.map((item, idx) => {
            const rId = String(item.id);
            const linkedLeftId = getLeftForRight(rId);
            const pairIdx = linkedLeftId ? getPairIndexForLeft(linkedLeftId) : -1;
            const palette = pairIdx >= 0 ? PAIR_COLORS[pairIdx % PAIR_COLORS.length] : null;
            const isPairCorrect = showResult && linkedLeftId && String(answerMap[linkedLeftId]) === rId;

            return (
              <div
                key={rId}
                className={`matching-card glass-panel ${selectedLeftId && !linkedLeftId ? 'awaiting-pick' : ''} ${showResult ? (isPairCorrect ? 'correct-answer' : 'wrong-answer') : ''}`}
                style={!showResult && palette ? { background: palette.bg, borderColor: palette.border } : undefined}
                onClick={() => handleRightClick(rId)}
              >
                <span className="matching-index">{String.fromCharCode(65 + idx)}.</span>
                <span className="matching-text">{item.text}</span>
                {linkedLeftId && (
                  <span
                    className="matching-pair-pill"
                    style={{ background: showResult ? (isPairCorrect ? '#16a34a' : '#dc2626') : palette?.badge }}
                  >
                    #{pairIdx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="activity-actions">
        <button
          className="btn-primary"
          disabled={!allMatched || showResult}
          onClick={handleSubmit}
        >
          Submit Matches ({Object.keys(pairs).length}/{leftItems.length})
        </button>
      </div>
    </div>
  );
};

export default MatchingActivity;

