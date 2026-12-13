import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import '../score-feedback/ScoreFeedback.css';

const GenerateActivityScore = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { recordPracticeResult } = useProgress();
  const [showConfetti, setShowConfetti] = useState(false);
  const recordedRef = useRef(false);

  const score = location.state?.score ?? 0;
  const total = location.state?.total ?? 0;
  const answerHistory = location.state?.answerHistory || [];
<<<<<<< Updated upstream
  const percentage = Math.round((score / total) * 100);
=======
  const analysisResult = location.state?.analysisResult || null;
  const percentage =
    location.state?.percentage !== undefined
      ? Math.round(Number(location.state.percentage))
      : total > 0
        ? Math.round((score / total) * 100)
        : 0;
>>>>>>> Stashed changes

  const [reviewType, setReviewType] = useState(null);

  useEffect(() => {
<<<<<<< Updated upstream
    setShowConfetti(true);
    triggerMascotVoice(`Activity Complete! You scored ${percentage} percent!`);
    incrementActivities();
    addStars(score * 10);
    updateSubjectProgress('Mathematics', 5); // Add 5% progress to Mathematics
    if (percentage === 100) {
      incrementCourses();
    }
  }, []);

  const handleNextActivity = () => {
    navigate('/activity-map');
=======
    setShowConfetti(percentage >= 40);
    triggerMascotVoice(`Practice Complete! You scored ${percentage} percent!`);

    if (!recordedRef.current && location.state && total > 0) {
      recordedRef.current = true;
      recordPracticeResult({
        attemptKey: location.state.attemptKey,
        activityId: location.state?.generatedActivity?.activityId || null,
        activityTitle: `${moduleTopic} (${location.state?.type || 'AI Practice'})`,
        subjectName: courseSubject,
        moduleTitle: moduleTopic,
        courseTitle,
        score,
        total,
        percentage,
        timeSpentMins: location.state.timeSpentMins || 2,
        skipBackendSync: Boolean(analysisResult?.progressSynced)
      });
    }
  }, []);

  const handleBackToModule = () => {
    navigate('/notes', {
      state: {
        course: courseTitle || 'Course',
        courseId: location.state?.courseId,
        module: moduleTopic,
        moduleId: location.state?.moduleId,
        subject: courseSubject,
        focusActivities: true
      }
    });
  };

  const handleOpenActivityMap = () => {
    navigate('/activity-map', {
      state: {
        course: courseTitle,
        courseId: location.state?.courseId,
        module: moduleTopic,
        moduleId: location.state?.moduleId,
        subject: courseSubject
      }
    });
>>>>>>> Stashed changes
  };

  const reviewItems = reviewType === 'correct' 
    ? answerHistory.filter(h => h.isCorrect) 
    : answerHistory.filter(h => !h.isCorrect);

  return (
    <div className="score-page">
      {showConfetti && <div className="confetti-container"><AppIcon icon="twemoji:party-popper" /><AppIcon icon="twemoji:confetti-ball" /><AppIcon icon="twemoji:sparkles" /><AppIcon icon="twemoji:confetti-ball" /><AppIcon icon="twemoji:party-popper" /></div>}

      <div className="score-card glass-panel">
<<<<<<< Updated upstream
        <h2>Activity Complete! <AppIcon icon="twemoji:trophy" /></h2>
=======
        <h2>AI Practice Complete! <AppIcon icon="twemoji:trophy" /></h2>
        {(courseTitle || moduleTopic) && (
          <p style={{ marginTop: '-0.5rem', marginBottom: '1rem', opacity: 0.9, fontWeight: 700 }}>
            {courseTitle ? `${courseTitle} • ` : ''}{moduleTopic}
          </p>
        )}
>>>>>>> Stashed changes

        <div className="score-stats" style={{ background: 'none', justifyContent: 'center' }}>
          <div 
            className="stat-circle score-total"
            style={{ background: `conic-gradient(var(--aqua) ${percentage}%, rgba(255,255,255,0.2) 0)` }}
          >
            <span className="value">{percentage}%</span>
            <span className="label">Score</span>
          </div>
          {/* Rewards removed as requested */}
        </div>

        <div className="performance-summary">
          <div className="summary-item correct clickable" onClick={() => setReviewType('correct')}>
            <span><AppIcon icon="twemoji:check-mark-button" /> Correct Answers</span>
            <span>{score}/{total}</span>
          </div>
          <div className="summary-item wrong clickable" onClick={() => setReviewType('wrong')}>
            <span><AppIcon icon="twemoji:cross-mark" /> Wrong Answers</span>
            <span>{Math.max(0, total - score)}</span>
          </div>
          <div className="summary-item weakness">
            <span><AppIcon icon="twemoji:light-bulb" /> Area to Review</span>
            <span>Ocean Habitats</span>
          </div>
        </div>

        <div className="feedback-box">
<<<<<<< Updated upstream
          <p><strong>Bubbles says:</strong> "You did fantastic! Just review your habitats and you'll be perfect!"</p>
        </div>

        <div className="score-actions">
          <button className="btn-secondary" onClick={() => navigate('/generate-activity-activity', { state: location.state })}>Retry Activity</button>
          <button className="btn-secondary" onClick={() => navigate('/generate-activity')}>Generate Another</button>
          <button className="btn-primary" onClick={handleNextActivity}>Explore Quest Map</button>
=======
          <p>
            <strong>Bubbles says:</strong>{' '}
            {analysisResult?.performanceSummary
              ? analysisResult.performanceSummary
              : percentage >= 80
                ? `Great practice on ${moduleTopic}! Now try the Activity Map to score and earn batches!`
                : `Good effort! Practice more or open the Activity Map to earn your course batches!`}
          </p>
        </div>

        <div className="score-actions" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            className="btn-secondary"
            onClick={() => navigate('/generate-activity-activity', { state: location.state })}
          >
            Retry Practice
          </button>
          <button
            className="btn-secondary"
            onClick={() =>
              navigate('/generate-activity', {
                state: {
                  course: courseTitle,
                  courseId: location.state?.courseId,
                  module: moduleTopic,
                  moduleId: location.state?.moduleId,
                  subject: courseSubject
                }
              })
            }
          >
            Generate Another Type
          </button>
          {hasModuleContext && (
            <button className="btn-primary" onClick={handleBackToModule}>
              Back to Module <AppIcon icon="twemoji:open-book" />
            </button>
          )}
          <button className="btn-secondary" onClick={handleOpenActivityMap}>
            Activity Map <AppIcon icon="twemoji:world-map" />
          </button>
          <button
            className="btn-secondary"
            onClick={() =>
              navigate('/recommendations', {
                state: {
                  score,
                  total,
                  percentage,
                  subject: courseSubject,
                  moduleId: location.state?.moduleId,
                  module: moduleTopic
                }
              })
            }
          >
            Next Picks <AppIcon icon="twemoji:direct-hit" />
          </button>
>>>>>>> Stashed changes
        </div>
      </div>

      {reviewType && (
        <div className="modal-overlay" onClick={() => setReviewType(null)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{reviewType === 'correct' ? <><AppIcon icon="twemoji:check-mark-button" /> Correct Answers</> : <><AppIcon icon="twemoji:cross-mark" /> Wrong Answers</>}</h2>
              <button className="close-btn" onClick={() => setReviewType(null)}>×</button>
            </div>
            <div className="modal-body">
              {reviewItems.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#666' }}>No items to review here.</p>
              ) : (
                reviewItems.map((item, idx) => (
                  <div key={idx} className={`review-item ${item.isCorrect ? 'correct' : 'wrong'}`}>
                    <h4 className="review-question">
                      {item.icon && <AppIcon icon={item.icon} />} {item.question}
                    </h4>
                    <div className="review-answers">
                      <div className="student-answer">
                        <strong>You answered:</strong> <span>{item.studentAnswer}</span>
                      </div>
                      {!item.isCorrect && (
                        <div className="correct-answer">
                          <strong>Correct answer:</strong> <span>{item.correctAnswer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenerateActivityScore;
