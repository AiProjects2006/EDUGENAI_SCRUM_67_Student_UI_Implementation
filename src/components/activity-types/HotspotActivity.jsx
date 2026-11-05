import React, { useState, useRef, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const HotspotActivity = ({ data, onAnswerSubmit }) => {
  const [showResult, setShowResult] = useState(false);
  const [clickPos, setClickPos] = useState(null);
  const [selectedRegionId, setSelectedRegionId] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef(null);

  const regions = Array.isArray(data.regions) ? data.regions : [];
  const hasRegions = regions.length > 0;

  useEffect(() => {
    setShowResult(false);
    setClickPos(null);
    setSelectedRegionId(null);
    setImgFailed(false);
  }, [data]);

  const isRegionCorrect = (region) => {
    if (!region) return false;
    if (typeof region.isCorrect === 'boolean') return region.isCorrect;
    if (data.correctRegion) {
      return (
        String(region.label || '').trim().toLowerCase() ===
        String(data.correctRegion).trim().toLowerCase()
      );
    }
    return false;
  };

  const handleRegionSelect = (e, region) => {
    e.stopPropagation();
    if (showResult) return;

    const rId = region.id || region.label;
    setSelectedRegionId(rId);
    setShowResult(true);

    const isCorrect = isRegionCorrect(region);
    if (onAnswerSubmit) {
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        region.label || 'Selected hotspot'
      );
    }
  };

  const handleLegacyImageClick = (e) => {
    if (showResult || hasRegions) return;
    if (!imgRef.current) return;

    const rect = imgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const yPercent = (y / rect.height) * 100;

    setClickPos({ x, y });
    const isCorrect = yPercent >= 55;
    setShowResult(true);

    if (onAnswerSubmit) {
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        isCorrect ? 'Clicked correct area' : 'Clicked wrong area'
      );
    }
  };

  return (
    <div className="activity-container hotspot-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      {data.imageDescription && (
        <p className="activity-helper-text">
          <AppIcon icon="twemoji:framed-picture" /> Diagram: {data.imageDescription}
        </p>
      )}

      <div className="hotspot-image-container" style={{ position: 'relative', display: 'inline-block', margin: '0 auto' }}>
        <div
          ref={imgRef}
          className="hotspot-image-wrapper glass-panel"
          style={{
            position: 'relative',
            padding: '10px',
            minWidth: '320px',
            cursor: showResult || hasRegions ? 'default' : 'crosshair'
          }}
          onClick={handleLegacyImageClick}
        >
          {data.imageUrl && !imgFailed ? (
            <img
              src={data.imageUrl}
              alt={data.imageDescription || 'Activity diagram'}
              style={{ width: '100%', maxWidth: '520px', maxHeight: '380px', objectFit: 'cover', display: 'block', borderRadius: '10px' }}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="hotspot-diagram-canvas">
              <span style={{ fontSize: '2.5rem' }}><AppIcon icon="twemoji:world-map" /></span>
              <p style={{ fontWeight: 700, marginTop: '0.5rem' }}>
                {data.imageDescription || 'Interactive Concept Diagram'}
              </p>
              {!hasRegions && (
                <div style={{ marginTop: 'auto', padding: '16px', borderTop: '2px dashed #4facfe', width: '100%', textAlign: 'center' }}>
                  Click Target Zone (Lower Section)
                </div>
              )}
            </div>
          )}

          {/* Interactive Hotspot Region Pins */}
          {hasRegions &&
            regions.map((region, idx) => {
              const rId = region.id || region.label || String(idx);
              const xPct = Math.min(88, Math.max(12, Number(region.x) || 25 + idx * 18));
              const yPct = Math.min(88, Math.max(14, Number(region.y) || 25 + idx * 18));
              const correctZone = isRegionCorrect(region);
              const isChosen = selectedRegionId === rId;

              let pinClass = 'hotspot-pin-btn ';
              if (showResult) {
                if (correctZone) pinClass += 'correct-pin ';
                else if (isChosen) pinClass += 'wrong-pin ';
              }

              return (
                <button
                  key={rId}
                  type="button"
                  className={pinClass}
                  style={{ left: `${xPct}%`, top: `${yPct}%` }}
                  disabled={showResult}
                  onClick={(e) => handleRegionSelect(e, region)}
                >
                  <AppIcon icon="twemoji:round-pushpin" />
                  <span>{region.label || `Zone ${idx + 1}`}</span>
                </button>
              );
            })}

          {/* Legacy click marker when no regions array is present */}
          {!hasRegions && showResult && clickPos && (
            <div
              style={{
                position: 'absolute',
                left: clickPos.x - 15,
                top: clickPos.y - 15,
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.85)',
                border: '3px solid #ff0055',
                boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1rem'
              }}
            >
              <AppIcon icon="twemoji:round-pushpin" />
            </div>
          )}
        </div>
      </div>

      <div className="activity-actions">
        {!showResult && (
          <p className="activity-helper-text">
            {hasRegions
              ? 'Click the correct hotspot pin on the diagram to submit your answer.'
              : 'Click directly on the diagram area to submit your answer.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default HotspotActivity;
