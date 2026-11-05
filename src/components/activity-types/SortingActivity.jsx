import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';
import DragDropActivity from './DragDropActivity';

const SortingActivity = ({ data, onAnswerSubmit }) => {
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const sourceItems = Array.isArray(data.items) ? data.items : [];

  const [items, setItems] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    setItems(
      sourceItems.map((item, idx) => ({
        ...item,
        _uid: `${item.name}-${idx}`,
        currentCategory: 'unsorted'
      }))
    );
    setSelectedItemId(null);
    setShowResult(false);
  }, [data]);

  if (
    (data.sortMode === 'sequence' || categories.length === 0) &&
    Array.isArray(data.itemsToOrder) &&
    data.itemsToOrder.length > 0
  ) {
    return <DragDropActivity data={data} onAnswerSubmit={onAnswerSubmit} />;
  }

  const moveItemToCategory = (uid, targetCategory) => {
    if (showResult || !uid) return;
    setItems((prev) =>
      prev.map((item) =>
        item._uid === uid ? { ...item, currentCategory: targetCategory } : item
      )
    );
    setSelectedItemId(null);
  };

  const handleDragStart = (e, uid) => {
    if (showResult) return;
    e.dataTransfer.setData('itemUid', uid);
  };

  const handleDrop = (e, targetCategory) => {
    if (showResult) return;
    e.preventDefault();
    const uid = e.dataTransfer.getData('itemUid');
    moveItemToCategory(uid, targetCategory);
  };

  const handleItemClick = (e, item) => {
    e.stopPropagation();
    if (showResult) return;
    if (item.currentCategory !== 'unsorted') {
      // Return placed item back to bank when clicked
      moveItemToCategory(item._uid, 'unsorted');
      return;
    }
    setSelectedItemId((prev) => (prev === item._uid ? null : item._uid));
  };

  const handleCategoryClick = (category) => {
    if (showResult || !selectedItemId) return;
    moveItemToCategory(selectedItemId, category);
  };

  const handleSubmit = () => {
    const unsortedItems = items.filter((i) => i.currentCategory === 'unsorted');
    if (unsortedItems.length > 0 || showResult) return;

    setShowResult(true);

    const isCorrect = items.every(
      (item) =>
        String(item.currentCategory).trim().toLowerCase() ===
        String(item.category).trim().toLowerCase()
    );

    if (onAnswerSubmit) {
      const studentAnswer = items.map((i) => `${i.name} -> ${i.currentCategory}`).join(', ');
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        studentAnswer
      );
    }
  };

  const unsortedItems = items.filter((i) => i.currentCategory === 'unsorted');
  const isReadyToSubmit = items.length > 0 && unsortedItems.length === 0;

  return (
    <div className="activity-container sorting-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      <p className="activity-helper-text">
        {selectedItemId
          ? 'Now click a category box below to place the selected item!'
          : 'Drag items into a category — or click an item and then click a category box.'}
      </p>

      <div className="sorting-workspace">
        {/* Unsorted Items Bank */}
        <div
          className="unsorted-bank glass-panel"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'unsorted')}
        >
          <h3>Items to Sort ({unsortedItems.length} left)</h3>
          <div className="draggable-items">
            {unsortedItems.map((item) => (
              <div
                key={item._uid}
                className={`draggable-item glass-panel ${selectedItemId === item._uid ? 'selected-sort-item' : ''}`}
                draggable={!showResult}
                onDragStart={(e) => handleDragStart(e, item._uid)}
                onClick={(e) => handleItemClick(e, item)}
              >
                {item.icon && <AppIcon icon={item.icon} />} {item.name}
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="categories-grid">
          {categories.map((category, idx) => (
            <div
              key={idx}
              className={`sort-category glass-panel ${selectedItemId ? 'awaiting-drop' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, category)}
              onClick={() => handleCategoryClick(category)}
            >
              <h3>{category}</h3>
              <div className="category-items">
                {items
                  .filter((i) => i.currentCategory === category)
                  .map((item) => {
                    const itemCorrect =
                      String(item.currentCategory).trim().toLowerCase() ===
                      String(item.category).trim().toLowerCase();
                    return (
                      <div
                        key={item._uid}
                        className={`draggable-item glass-panel ${showResult ? (itemCorrect ? 'correct' : 'wrong') : ''}`}
                        draggable={!showResult}
                        onDragStart={(e) => handleDragStart(e, item._uid)}
                        onClick={(e) => handleItemClick(e, item)}
                      >
                        {item.icon && <AppIcon icon={item.icon} />} {item.name}
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="activity-actions">
        <button
          className="btn-primary"
          disabled={!isReadyToSubmit || showResult}
          onClick={handleSubmit}
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
};

export default SortingActivity;
