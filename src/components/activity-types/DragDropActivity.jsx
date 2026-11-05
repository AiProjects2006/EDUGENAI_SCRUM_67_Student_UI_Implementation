import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

// Utility to shuffle array so initial order isn't already solved
const shuffleNonIdentical = (array) => {
  if (!Array.isArray(array) || array.length <= 1) return [...(array || [])];
  const newArray = [...array];
  for (let attempt = 0; attempt < 5; attempt++) {
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    const identical = newArray.every((val, idx) => val === array[idx]);
    if (!identical) return newArray;
  }
  return newArray.reverse();
};

const DragDropActivity = ({ data, onAnswerSubmit }) => {
  const targetOrder = Array.isArray(data.itemsToOrder) ? data.itemsToOrder : [];
  const [items, setItems] = useState([]);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    setItems(shuffleNonIdentical(targetOrder));
    setShowResult(false);
  }, [data]);

  const handleDragStart = (e, index) => {
    if (showResult) return;
    e.dataTransfer.setData('dragIndex', String(index));
  };

  const handleDrop = (e, dropIndex) => {
    if (showResult) return;
    const dragIndex = parseInt(e.dataTransfer.getData('dragIndex'), 10);
    if (Number.isNaN(dragIndex) || dragIndex === dropIndex) return;

    const newItems = [...items];
    const [draggedItem] = newItems.splice(dragIndex, 1);
    newItems.splice(dropIndex, 0, draggedItem);
    setItems(newItems);
  };

  const moveStep = (index, direction) => {
    if (showResult) return;
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= items.length) return;
    const newItems = [...items];
    [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];
    setItems(newItems);
  };

  const handleSubmit = () => {
    if (showResult || items.length === 0) return;
    setShowResult(true);

    const isCorrect = items.every((item, idx) => item === targetOrder[idx]);

    if (onAnswerSubmit) {
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        items.join(' → ')
      );
    }
  };

  return (
    <div className="activity-container drag-drop-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      <p className="activity-helper-text">
        Drag steps into the right sequence, or use the ↑ / ↓ arrows to reorder.
      </p>

      <div className="order-list">
        {items.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className={`order-item glass-panel ${showResult ? (item === targetOrder[idx] ? 'correct' : 'wrong') : ''}`}
            draggable={!showResult}
            onDragStart={(e) => handleDragStart(e, idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, idx)}
          >
            <span className="order-number">{idx + 1}.</span>
            <span className="order-text">{item}</span>
            {!showResult && (
              <div className="order-move-btns">
                <button
                  type="button"
                  className="order-arrow-btn"
                  disabled={idx === 0}
                  onClick={() => moveStep(idx, -1)}
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="order-arrow-btn"
                  disabled={idx === items.length - 1}
                  onClick={() => moveStep(idx, 1)}
                  title="Move down"
                >
                  ↓
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="activity-actions">
        <button
          className="btn-primary"
          disabled={showResult || items.length === 0}
          onClick={handleSubmit}
        >
          Submit Order
        </button>
      </div>
    </div>
  );
};

export default DragDropActivity;
