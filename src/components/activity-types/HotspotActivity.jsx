import React, { useState, useRef } from 'react';
import { AppIcon } from '../common/AppIcon/AppIcon';

const HotspotActivity = ({ data, onAnswerSubmit }) => {
  const [showResult, setShowResult] = useState(false);
  const [clickPos, setClickPos] = useState(null);
  const imgRef = useRef(null);

<<<<<<< Updated upstream
  const handleImageClick = (e) => {
    if (showResult) return;

=======
  const regions = Array.isArray(data.regions) ? data.regions : [];
  const isCoordinateBoxMode = regions.length > 0 && regions.every((r) => r.isCoordinateBox);
  const hasPinRegions = regions.length > 0 && !isCoordinateBoxMode;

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

  const isInsideCoordinateBox = (pctX, pctY, region) => {
    const rx = Number(region.x ?? 0);
    const ry = Number(region.y ?? 0);
    const rw = Number(region.width ?? 100);
    const rh = Number(region.height ?? 100);
    return pctX >= rx && pctX <= rx + rw && pctY >= ry && pctY <= ry + rh;
  };

  const handleLegacyImageClick = (e) => {
    if (showResult || hasPinRegions) return;
    if (!imgRef.current) return;

>>>>>>> Stashed changes
    const rect = imgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

<<<<<<< Updated upstream
    setClickPos({ x, y });

    // Mocking the hotspot logic: For "roots", let's assume the bottom 45% of the image is the correct zone
    const isCorrect = yPercent >= 55; // Clicked in the bottom 45%

    setShowResult(true);

    if (onAnswerSubmit) {
      onAnswerSubmit(isCorrect, isCorrect ? data.correctFeedback : data.incorrectFeedback, isCorrect ? "Clicked correct area" : "Clicked wrong area");
=======
    setClickPos({ x, y, xPercent, yPercent });
    const isCorrect = isCoordinateBoxMode
      ? regions.some((r) => isInsideCoordinateBox(xPercent, yPercent, r))
      : yPercent >= 55;
    setShowResult(true);

    if (onAnswerSubmit) {
      onAnswerSubmit(
        isCorrect,
        isCorrect ? data.correctFeedback : data.incorrectFeedback,
        isCorrect ? `Clicked target area (${Math.round(xPercent)}%, ${Math.round(yPercent)}%)` : `Clicked (${Math.round(xPercent)}%, ${Math.round(yPercent)}%)`
      );
>>>>>>> Stashed changes
    }
  };

  return (
    <div className="activity-container hotspot-activity">
      <h2 className="activity-question">
        {data.icon && <AppIcon icon={data.icon} />}{' '}
        {data.question}
      </h2>

      <div className="hotspot-image-container" style={{ position: 'relative', display: 'inline-block', margin: '0 auto' }}>
<<<<<<< Updated upstream
        {data.imageUrl ? (
           <div 
             ref={imgRef}
             className="hotspot-image-wrapper glass-panel" 
             style={{ padding: '10px', cursor: showResult ? 'default' : 'crosshair' }}
             onClick={handleImageClick}
           >
             {/* If the image doesn't load, show a placeholder box */}
             <img 
               src={data.imageUrl} 
               alt="Activity diagram" 
               style={{ maxWidth: '100%', maxHeight: '400px', display: 'block', borderRadius: '8px' }}
               onError={(e) => {
                 e.target.style.display = 'none';
                 e.target.nextSibling.style.display = 'flex';
               }}
             />
             <div 
               className="image-placeholder" 
               style={{ display: 'none', width: '300px', height: '400px', background: 'rgba(0,0,0,0.3)', color: 'white', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', borderRadius: '8px' }}
             >
                <span style={{ fontSize: '3rem' }}><AppIcon icon="twemoji:herb" /></span>
                <p>Plant Diagram (Missing Image)</p>
                <div style={{ marginTop: 'auto', padding: '20px', borderTop: '2px dashed #4facfe', width: '100%', textAlign: 'center' }}>
                  Roots Zone (Bottom 30%)
=======
        <div
          ref={imgRef}
          className="hotspot-image-wrapper glass-panel"
          style={{
            position: 'relative',
            padding: '10px',
            minWidth: '320px',
            cursor: showResult || hasPinRegions ? 'default' : 'crosshair'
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
              {!hasPinRegions && !isCoordinateBoxMode && (
                <div style={{ marginTop: 'auto', padding: '16px', borderTop: '2px dashed #4facfe', width: '100%', textAlign: 'center' }}>
                  Click Target Zone (Lower Section)
>>>>>>> Stashed changes
                </div>
             </div>

<<<<<<< Updated upstream
             {/* Show where they clicked */}
             {showResult && clickPos && (
               <div 
                 style={{
                   position: 'absolute',
                   left: clickPos.x - 15,
                   top: clickPos.y - 15,
                   width: '30px',
                   height: '30px',
                   borderRadius: '50%',
                   background: 'rgba(255, 255, 255, 0.8)',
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
        ) : (
          <div className="glass-panel" style={{ padding: '2rem' }}>No image provided for this activity.</div>
        )}
      </div>

      <div className="activity-actions">
        {/* We don't need a submit button because clicking the image IS the submission */}
        {!showResult && <p style={{ color: '#666', fontStyle: 'italic' }}>Click directly on the image to answer.</p>}
=======
          {/* Interactive Hotspot Region Pins */}
          {hasPinRegions &&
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

          {/* Coordinate bounding box reveal after click */}
          {isCoordinateBoxMode && showResult &&
            regions.map((region, idx) => (
              <div
                key={region.id || idx}
                style={{
                  position: 'absolute',
                  left: `${Math.max(0, Math.min(100, Number(region.x ?? 0)))}%`,
                  top: `${Math.max(0, Math.min(100, Number(region.y ?? 0)))}%`,
                  width: `${Math.max(5, Math.min(100, Number(region.width ?? 25)))}%`,
                  height: `${Math.max(5, Math.min(100, Number(region.height ?? 25)))}%`,
                  border: '3px dashed #06d6a0',
                  background: 'rgba(6, 214, 160, 0.2)',
                  borderRadius: '8px',
                  pointerEvents: 'none'
                }}
              />
            ))}

          {/* Click marker when clicking coordinate box or legacy image */}
          {!hasPinRegions && showResult && clickPos && (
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
            {hasPinRegions
              ? 'Click the correct hotspot pin on the diagram to submit your answer.'
              : 'Click directly on the diagram target area to submit your answer.'}
          </p>
        )}
>>>>>>> Stashed changes
      </div>
    </div>
  );
};

export default HotspotActivity;
