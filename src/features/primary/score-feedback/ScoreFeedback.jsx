<<<<<<< Updated upstream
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
    const percentage = Math.round((score / total) * 100);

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

    // Dynamic Recommendation / Feedback based on score
    let areaToReview = location.state?.weakness || 'Ocean Habitats';
    let mascotFeedback = "You did fantastic! Just review your habitats and you'll be perfect!";
    
    if (percentage >= 90) {
        areaToReview = 'None! You are a pro!';
        mascotFeedback = 'Outstanding work! You mastered this topic completely!';
    } else if (percentage < 60) {
        areaToReview = location.state?.weakness || 'Marine Biology Basics';
        mascotFeedback = "Don't give up! Let's review the basics and try again!";
    }

    useEffect(() => {
        setShowConfetti(true);
        triggerMascotVoice(`Activity Complete! You scored ${percentage} percent and earned a ${badgeLabel}!`);
    }, []);

    const handleNextActivity = () => {
        const playingLevelId = parseInt(sessionStorage.getItem('playingLevelId') || '1', 10);
        const activeLevelId = parseInt(sessionStorage.getItem('activeLevelId') || '1', 10);

        // If they beat the current active level, unlock the next one
        if (playingLevelId === activeLevelId) {
            sessionStorage.setItem('activeLevelId', activeLevelId + 1);
        }

        // If they beat the boss (Level 6)
        if (playingLevelId === 6) {
            navigate('/recommendations', { state: { score, total, answerHistory } });
        } else {
            navigate('/activity-map');
        }
    };

    const reviewItems = reviewType === 'correct' 
        ? answerHistory.filter(h => h.isCorrect) 
        : answerHistory.filter(h => !h.isCorrect);

    return (
        <div className="score-page">
            {showConfetti && <div className="confetti-container"><AppIcon icon="twemoji:party-popper" /><AppIcon icon="twemoji:confetti-ball" /><AppIcon icon="twemoji:sparkles" /><AppIcon icon="twemoji:confetti-ball" /><AppIcon icon="twemoji:party-popper" /></div>}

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
                        {/*90–100% → 3 ⭐*/}
                        {/*60–89%  → 2 ⭐*/}
                        {/*0–59%   → 1 ⭐*/}
                        <div className="reward"><span className="icon"><AppIcon icon="twemoji:coin" /></span> +{percentage} Coins</div>
                        {/*100% → 100 coins*/}
                        {/*90%  → 90 coins*/}
                        {/*80%  → 80 coins*/}
                        {/*60%  → 60 coins*/}
                        {/*40%  → 40 coins*/}
                        <div className="reward"><span className="icon"><AppIcon icon="twemoji:sparkles" /></span> +{score * 25} XP</div>
                        {/*4/5  → 4 × 25 = 100 XP*/}
                        {/*8/10 → 8 × 25 = 200 XP*/}
                        {/*10/10 → 10 × 25 = 250 XP*/}

                        {/*const xp = 50 + (score * 25);*/}
                        {/* Easy	            50 XP*/}
                        {/* Medium	        75 XP*/}
                        {/* Hard         	100 XP*/}
                        {/* Boss Challenge	150 XP*/}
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

                <div className="score-actions">
                    <button className="btn-secondary" onClick={() => navigate('/activity')}>Retry Activity</button>
                    <button className="btn-secondary" onClick={() => navigate('/generate-activity')}>try Generate Activity</button>
                    <button className="btn-primary" onClick={handleNextActivity}>
                        {parseInt(sessionStorage.getItem('playingLevelId') || '1', 10) === 6 ? 'Recommendations' : 'Next Activity'} <AppIcon icon="twemoji:right-arrow" />
                    </button>
                </div>
            </div>

            {/* Review Modal */}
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

export default ScoreFeedback;
=======
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './ScoreFeedback.css';

const getTierBadgeMeta = (percentage = 0) => {
    const score = Number(percentage) || 0;
    if (score >= 90) return { label: 'Diamond Mastery', icon: 'twemoji:gem-stone', tier: 'diamond' };
    if (score >= 80) return { label: 'Gold Achiever', icon: 'twemoji:trophy', tier: 'gold' };
    if (score >= 60) return { label: 'Silver Scholar', icon: 'twemoji:medal', tier: 'silver' };
    return { label: 'Bronze Explorer', icon: 'twemoji:compass', tier: 'bronze' };
};

const ScoreFeedback = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice } = useOceanAudio();
    const { recordMapActivityResult } = useProgress();

    const [showConfetti, setShowConfetti] = useState(false);
    const [reviewType, setReviewType] = useState(null);
    const [outcome, setOutcome] = useState(null);
    const recordedRef = useRef(false);

    const score = location.state?.score ?? 0;
    const total = location.state?.total ?? 0;
    const earnedMarks = location.state?.earnedMarks ?? score;
    const totalMarks = location.state?.totalMarks ?? total;
    const answerHistory = location.state?.answerHistory || [];
    const percentage =
        location.state?.percentage !== undefined
            ? Math.round(Number(location.state.percentage))
            : total > 0
                ? Math.round((score / total) * 100)
                : 0;

    const moduleCtx = (() => {
        if (
            location.state?.moduleId ||
            location.state?.module ||
            location.state?.courseId ||
            location.state?.course
        ) return location.state;
        try {
            const raw = sessionStorage.getItem('questModuleContext');
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    })();

    const tierMeta = outcome?.tierMeta || getTierBadgeMeta(percentage);
    const passed = percentage >= 40;
    const earnedStarsDisplay = outcome?.bonusStars ?? (percentage >= 80 ? 10 : percentage >= 60 ? 6 : percentage >= 40 ? 3 : 0);
    const coinsDisplay = outcome?.coinsGain ?? (passed ? percentage : 10);
    const xpDisplay = outcome?.xpGain ?? (passed ? Math.max(10, Math.round(percentage * 0.5)) : 5);
    const newlyUnlockedBadges = outcome?.newlyUnlockedBadges || [];

    const analysisResult = location.state?.analysisResult || null;
    let areaToReview = location.state?.weakness || moduleCtx?.module || 'Module Concepts';
    let mascotFeedback = analysisResult?.performanceSummary
        || `Nice work! Review ${areaToReview} to boost your score even higher!`;

    if (percentage >= 90) {
        areaToReview = 'None! Mastery achieved!';
        mascotFeedback = analysisResult?.performanceSummary
            ? `Outstanding work! You earned the Diamond Mastery batch! ${analysisResult.performanceSummary}`
            : 'Outstanding work! You earned the Diamond Mastery batch!';
    } else if (percentage >= 80) {
        areaToReview = 'Almost perfect — just 1 small detail to polish!';
        mascotFeedback = analysisResult?.performanceSummary
            ? `Awesome score! You earned the Gold Achiever batch! ${analysisResult.performanceSummary}`
            : 'Awesome score! You earned the Gold Achiever batch!';
    } else if (percentage < 40) {
        mascotFeedback = analysisResult?.performanceSummary
            ? `Score at least 40% to unlock the Bronze batch and the next activity on the map. ${analysisResult.performanceSummary}`
            : 'Score at least 40% to unlock the Bronze batch and the next activity on the map. Let us try again!';
    }

    useEffect(() => {
        setShowConfetti(passed);

        if (!recordedRef.current && location.state && (total > 0 || location.state.activityId || location.state.stageActivityKey)) {
            recordedRef.current = true;
            const res = recordMapActivityResult({
                attemptKey: location.state.attemptKey,
                activityId: location.state.activityId,
                stageActivityKey: location.state.stageActivityKey,
                isBuiltInStage: Boolean(location.state.isBuiltInStage),
                stageNumber: location.state.stageNumber,
                activityTitle: location.state.activityTitle || 'Module Activity',
                courseId: moduleCtx?.courseId || location.state.courseId,
                courseTitle: moduleCtx?.course || location.state.course,
                moduleId: moduleCtx?.moduleId || location.state.moduleId,
                moduleTitle: moduleCtx?.module || location.state.module,
                subjectName: moduleCtx?.subject || location.state.subject || moduleCtx?.course || 'General',
                score,
                total,
                earnedMarks,
                totalMarks,
                percentage,
                levelNumber: location.state.levelNumber || 1,
                totalLevels: location.state.totalLevels || 1,
                timeSpentMins: location.state.timeSpentMins || 2,
                skipBackendSync: Boolean(analysisResult?.progressSynced) || Boolean(location.state.isBuiltInStage)
            });
            setOutcome(res);
        }

        triggerMascotVoice(
            passed
                ? `Activity Complete! You scored ${percentage} percent${location.state?.stageReward ? ` and earned the ${location.state.stageReward} reward!` : ` and earned the ${tierMeta.label} batch!`}`
                : `You scored ${percentage} percent. Try again to reach 40 percent and unlock a batch!`
        );
    }, []);

    const playingLevelId = parseInt(location.state?.levelNumber || sessionStorage.getItem('playingLevelId') || '1', 10);
    const totalLevels = parseInt(location.state?.totalLevels || sessionStorage.getItem('playingTotalLevels') || '1', 10);

    const handleBackToMap = () => {
        navigate('/activity-map', {
            state: moduleCtx || {
                courseId: location.state?.courseId || null,
                course: location.state?.course || '',
                subject: location.state?.subject || '',
                from: 'modules'
            }
        });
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
                <h2>
                    {location.state?.activityTitle || 'Activity Complete!'}{' '}
                    <AppIcon icon={passed ? 'twemoji:trophy' : 'twemoji:direct-hit'} />
                </h2>

                {(moduleCtx?.course || moduleCtx?.module || location.state?.stageTitle) && (
                    <p style={{ marginTop: '-1rem', marginBottom: '1.25rem', opacity: 0.9, fontWeight: 700 }}>
                        {location.state?.stageTitle ? `${location.state.stageTitle} • ` : ''}
                        {moduleCtx?.course ? `${moduleCtx.course} • ` : ''}
                        {moduleCtx?.module}
                        {totalMarks > 0 ? ` • Marks: ${earnedMarks}/${totalMarks}` : ''}
                    </p>
                )}

                <div className="score-stats">
                    <div
                        className="stat-circle score-total"
                        style={{ background: `conic-gradient(var(--aqua) ${percentage}%, rgba(255,255,255,0.2) 0)` }}
                    >
                        <span className="value">{percentage}%</span>
                        <span className="label">Score</span>
                    </div>
                    <div className="rewards-earned">
                        <div className="reward">
                            <span className="icon"><AppIcon icon="twemoji:star" /></span> +{earnedStarsDisplay} Stars
                        </div>
                        <div className="reward">
                            <span className="icon"><AppIcon icon="twemoji:coin" /></span> +{coinsDisplay} Coins
                        </div>
                        <div className="reward">
                            <span className="icon"><AppIcon icon="twemoji:sparkles" /></span> +{xpDisplay} XP
                        </div>
                        <div className={`reward ${passed ? 'badge' : ''}`}>
                            <span className="icon"><AppIcon icon={tierMeta.icon} /></span> {tierMeta.label}
                        </div>
                    </div>
                </div>

                {newlyUnlockedBadges.length > 0 && (
                    <div className="unlocked-batches-box">
                        <h3><AppIcon icon="twemoji:party-popper" /> New Batches Unlocked!</h3>
                        <div className="unlocked-batches-list">
                            {newlyUnlockedBadges.map((b) => (
                                <div key={b.id} className="unlocked-batch-pill">
                                    <span className="batch-pill-icon">
                                        {b.image ? (
                                            <img src={b.image} alt={b.name} className="batch-pill-img" />
                                        ) : (
                                            <AppIcon icon={b.icon} />
                                        )}
                                    </span>
                                    <div>
                                        <strong>{b.name}</strong>
                                        <small>{b.requirement}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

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
                        <span>{areaToReview}</span>
                    </div>
                </div>

                <div className="feedback-box">
                    <p><strong>Bubbles says:</strong> "{mascotFeedback}"</p>
                </div>

                <div className="score-actions" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                    <button
                        className="btn-secondary"
                        onClick={() => navigate('/activity', { state: location.state || moduleCtx || undefined })}
                    >
                        Retry Activity
                    </button>
                    <button
                        className="btn-secondary"
                        onClick={() => navigate('/progress')}
                    >
                        My Batches & Progress <AppIcon icon="twemoji:trophy" />
                    </button>
                    <button
                        className="btn-secondary"
                        onClick={() =>
                            navigate('/recommendations', {
                                state: {
                                    score,
                                    total,
                                    percentage,
                                    subject: moduleCtx?.subject || location.state?.subject,
                                    moduleId: moduleCtx?.moduleId || location.state?.moduleId,
                                    module: moduleCtx?.module || location.state?.module
                                }
                            })
                        }
                    >
                        Next Picks <AppIcon icon="twemoji:direct-hit" />
                    </button>
                    {moduleCtx?.module && (
                        <button
                            className="btn-secondary"
                            onClick={() => navigate('/notes', { state: { ...moduleCtx, focusActivities: true } })}
                        >
                            Back to Module
                        </button>
                    )}
                    <button className="btn-primary" onClick={handleBackToMap}>
                        {passed && playingLevelId >= totalLevels ? 'View Completed Map' : 'Back to Activity Map'}{' '}
                        <AppIcon icon="twemoji:world-map" />
                    </button>
                </div>
            </div>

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
>>>>>>> Stashed changes
