import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './ScoreFeedback.css';

const ScoreFeedback = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice } = useOceanAudio();
    const [showConfetti, setShowConfetti] = useState(false);

    // Retrieve score from navigation state, or default to mock data
    const score = location.state?.score ?? 4;
    const total = location.state?.total ?? 5;
    const answerHistory = location.state?.answerHistory || [];
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    const moduleCtx = (() => {
        if (location.state?.moduleId || location.state?.module) return location.state;
        try {
            const raw = sessionStorage.getItem('questModuleContext');
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    })();

    const [reviewType, setReviewType] = useState(null); // 'correct' or 'wrong'

    // Determine Badge Tier
    let badgeLabel = 'Participant';
    let badgeIcon = 'twemoji:glowing-star';
    if (percentage >= 90) {
        badgeLabel = 'Diamond Badge';
        badgeIcon = 'twemoji:gem-stone';
    } else if (percentage >= 80) {
        badgeLabel = 'Gold Badge';
        badgeIcon = 'twemoji:1st-place-medal';
    } else if (percentage >= 60) {
        badgeLabel = 'Silver Badge';
        badgeIcon = 'twemoji:2nd-place-medal';
    } else if (percentage >= 40) {
        badgeLabel = 'Bronze Badge';
        badgeIcon = 'twemoji:3rd-place-medal';
    }

    let areaToReview = location.state?.weakness || moduleCtx?.module || 'Ocean Habitats';
    let mascotFeedback = `You did fantastic! Just review ${areaToReview} and you'll be perfect!`;

    if (percentage >= 90) {
        areaToReview = 'None! You are a pro!';
        mascotFeedback = 'Outstanding work! You mastered this topic completely!';
    } else if (percentage < 60) {
        areaToReview = location.state?.weakness || moduleCtx?.module || 'Marine Biology Basics';
        mascotFeedback = "Don't give up! Let's review the basics and try again!";
    }

    useEffect(() => {
        setShowConfetti(true);
        triggerMascotVoice(`Activity Complete! You scored ${percentage} percent and earned a ${badgeLabel}!`);
    }, []);

    const playingLevelId = parseInt(sessionStorage.getItem('playingLevelId') || '1', 10);
    const totalLevels = parseInt(sessionStorage.getItem('playingTotalLevels') || '6', 10);
    const levelStorageKey = sessionStorage.getItem('playingLevelStorageKey') || 'activeLevelId';

    const handleNextActivity = () => {
        const activeLevelId = parseInt(sessionStorage.getItem(levelStorageKey) || '1', 10);

        if (playingLevelId >= activeLevelId) {
            sessionStorage.setItem(levelStorageKey, String(playingLevelId + 1));
        }

        if (playingLevelId >= totalLevels) {
            navigate('/recommendations', { state: { ...(moduleCtx || {}), score, total, answerHistory } });
        } else {
            navigate('/activity-map', { state: moduleCtx || undefined });
        }
    };

    const reviewItems =
        reviewType === 'correct'
            ? answerHistory.filter((h) => h.isCorrect)
            : answerHistory.filter((h) => !h.isCorrect);

    return (
        <div className="score-page">
            {showConfetti && (
                <div className="confetti-container">
                    <AppIcon icon="twemoji:party-popper" />
                    <AppIcon icon="twemoji:confetti-ball" />
                    <AppIcon icon="twemoji:sparkles" />
                    <AppIcon icon="twemoji:confetti-ball" />
                    <AppIcon icon="twemoji:party-popper" />
                </div>
            )}

            <div className="score-card glass-panel">
                <h2>Activity Complete! <AppIcon icon="twemoji:trophy" /></h2>

                <div className="score-stats">
                    <div
                        className="stat-circle score-total"
                        style={{ background: `conic-gradient(var(--aqua) ${percentage}%, rgba(255,255,255,0.2) 0)` }}
                    >
                        <span className="value">{percentage}%</span>
                        <span className="label">Score</span>
                    </div>
                    <div className="rewards-earned">
                        <div className="reward"><span className="icon"><AppIcon icon="twemoji:star" /></span> +{Math.max(1, Math.round(percentage / 33))} Stars</div>
                        <div className="reward"><span className="icon"><AppIcon icon="twemoji:coin" /></span> +{percentage} Coins</div>
                        <div className="reward"><span className="icon"><AppIcon icon="twemoji:sparkles" /></span> +{score * 25} XP</div>
                        {percentage >= 40 && (
                            <div className="reward badge"><span className="icon"><AppIcon icon={badgeIcon} /></span> {badgeLabel}</div>
                        )}
                    </div>
                </div>

                <div className="performance-summary">
                    <div className="summary-item correct clickable" onClick={() => setReviewType('correct')}>
                        <span><AppIcon icon="twemoji:check-mark-button" /> Correct Answers</span>
                        <span>{score}</span>
                    </div>
                    <div className="summary-item wrong clickable" onClick={() => setReviewType('wrong')}>
                        <span><AppIcon icon="twemoji:cross-mark" /> Wrong Answers</span>
                        <span>{total - score}</span>
                    </div>
                    <div className="summary-item weakness">
                        <span><AppIcon icon="twemoji:light-bulb" /> Area to Review</span>
                        <span>{areaToReview}</span>
                    </div>
                </div>

                <div className="feedback-box">
                    <p><strong>Bubbles says:</strong> "{mascotFeedback}"</p>
                </div>

                <div className="score-actions" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                    <button className="btn-secondary" onClick={() => navigate('/activity', { state: moduleCtx || undefined })}>
                        Retry Activity
                    </button>
                    {moduleCtx?.module && (
                        <button
                            className="btn-secondary"
                            onClick={() => navigate('/notes', { state: { ...moduleCtx, focusActivities: true } })}
                        >
                            Back to Module
                        </button>
                    )}
                    <button className="btn-primary" onClick={handleNextActivity}>
                        {playingLevelId >= totalLevels ? 'Recommendations' : 'Next Activity'} <AppIcon icon="twemoji:right-arrow" />
                    </button>
                </div>
            </div>

            {/* Review Modal */}
            {reviewType && (
                <div className="modal-overlay" onClick={() => setReviewType(null)}>
                    <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>
                                {reviewType === 'correct' ? (
                                    <><AppIcon icon="twemoji:check-mark-button" /> Correct Answers</>
                                ) : (
                                    <><AppIcon icon="twemoji:cross-mark" /> Wrong Answers</>
                                )}
                            </h2>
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

export default ScoreFeedback;
