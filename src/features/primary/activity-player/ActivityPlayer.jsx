<<<<<<< Updated upstream
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
=======
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
>>>>>>> Stashed changes
import { useOceanAudio } from '../../../context/AudioContext';
import { useUser } from '../../../context/UserContext';
import speechService from '../../../services/SpeechService';
import aiService from '../../../services/AIService';
import { analyzeActivityAnswers } from '../../../services/AnswerAnalysisService';
import { resolveStudentUserId } from '../../../services/EnrollmentService';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import ActivityRenderer from '../../../components/activity-types/ActivityRenderer';
import './ActivityPlayer.css';

const ActivityPlayer = () => {
    const navigate = useNavigate();
    const { triggerMascotVoice, triggerMascotAnimation } = useOceanAudio();
<<<<<<< Updated upstream
    
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [activities, setActivities] = useState([]);
    const [score, setScore] = useState(0);
=======
    const { user } = useUser();

    const [activityMeta, setActivityMeta] = useState(null);
    const [activities, setActivities] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
>>>>>>> Stashed changes
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackData, setFeedbackData] = useState({ isCorrect: false, text: '' });
    const [answerHistory, setAnswerHistory] = useState([]);
    const [timeLeft, setTimeLeft] = useState(null);
    const [noActivityFound, setNoActivityFound] = useState(false);
    const startTimeRef = useRef(Date.now());

    const currentActivity = activities[currentQuestionIndex];
    const totalQuestions = activities.length;

    // Load Content Creator activity questions from route state or sessionStorage backup
    useEffect(() => {
        setCurrentQuestionIndex(0);
        setAnswerHistory([]);
        setShowFeedback(false);
        startTimeRef.current = Date.now();

        let sourceData = location.state || null;
        if (!sourceData?.questions || !Array.isArray(sourceData.questions) || sourceData.questions.length === 0) {
            try {
                const rawSaved = sessionStorage.getItem('playingCreatorActivity');
                if (rawSaved) {
                    const parsed = JSON.parse(rawSaved);
                    if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
                        sourceData = parsed;
                    }
                }
            } catch (_) {}
        }

        if (sourceData && Array.isArray(sourceData.questions) && sourceData.questions.length > 0) {
            setActivityMeta({
                activityId: sourceData.activityId || sourceData.creatorActivity?.activityId || null,
                stageActivityKey: sourceData.stageActivityKey || null,
                isBuiltInStage: Boolean(sourceData.isBuiltInStage),
                stageNumber: sourceData.stageNumber || null,
                stageTitle: sourceData.stageTitle || '',
                stageDifficulty: sourceData.stageDifficulty || '',
                stageReward: sourceData.stageReward || '',
                stageRewardId: sourceData.stageRewardId || null,
                activityTitle: sourceData.activityTitle || sourceData.creatorActivity?.title || 'Module Activity',
                activityType: sourceData.activityType || sourceData.creatorActivity?.activityType || 'MCQ',
                difficulty: sourceData.difficulty || sourceData.creatorActivity?.difficulty || 'MEDIUM',
                totalMarks: sourceData.totalMarks || sourceData.creatorActivity?.totalMarks || null,
                levelNumber: sourceData.levelNumber || 1,
                totalLevels: sourceData.totalLevels || 1,
                courseId: sourceData.courseId || null,
                course: sourceData.course || '',
                moduleId: sourceData.moduleId || null,
                module: sourceData.module || '',
                subject: sourceData.subject || ''
            });
            setActivities(sourceData.questions);
            setNoActivityFound(false);
            return;
        }

        setNoActivityFound(true);
    }, [location.state]);

    // Per-question timer for timed quizzes
    useEffect(() => {
        if (currentActivity && currentActivity.timeLimitSeconds) {
            setTimeLeft(currentActivity.timeLimitSeconds);
        } else {
            setTimeLeft(null);
        }
    }, [currentActivity]);

    useEffect(() => {
        if (timeLeft === null || showFeedback) return;

        if (timeLeft <= 0) {
            handleAnswerSubmit(false, "Time's up!", 'Ran out of time');
            return;
        }

        const timerId = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, showFeedback]);

<<<<<<< Updated upstream
    // Load activities for the current level when the component mounts
    useEffect(() => {
        const levelId = sessionStorage.getItem('playingLevelId') || 1;
        const levelActivities = getActivitiesForLevel(levelId);
        
        // If we found activities for this level, use them. 
        // Otherwise fallback to an empty array (or we could show an error)
        setActivities(levelActivities);
    }, []);

=======
>>>>>>> Stashed changes
    useEffect(() => {
        if (currentActivity) {
            const readableQuestion = currentActivity.question.replace(/______/g, 'blank');
            triggerMascotVoice(`Here is question ${currentQuestionIndex + 1}! ${readableQuestion}`);
        }
    }, [currentQuestionIndex, currentActivity, triggerMascotVoice]);

    const handleReadQuestion = () => {
        if (currentActivity) {
            const readableQuestion = currentActivity.question.replace(/______/g, 'blank');
            triggerMascotVoice(readableQuestion);
        }
    };

    const handleAnswerSubmit = (isCorrect, feedbackText, studentAnswer) => {
        if (!currentActivity || showFeedback) return;

        const qPoints = Number(currentActivity.points) > 0 ? Number(currentActivity.points) : 1;
        setFeedbackData({ isCorrect, text: feedbackText });
        setShowFeedback(true);
        
        const historyItem = {
            question: currentActivity.question,
            icon: currentActivity.icon,
<<<<<<< Updated upstream
            correctAnswer: currentActivity.correctAnswer || (currentActivity.itemsToOrder ? currentActivity.itemsToOrder.join(', ') : 'Activity completed correctly'),
            studentAnswer: studentAnswer || 'N/A',
            isCorrect: isCorrect
        };
        
        setAnswerHistory(prev => [...prev, historyItem]);

        if (isCorrect) {
            setScore(prev => prev + 1);
=======
            correctAnswer:
                currentActivity.correctAnswer ||
                (currentActivity.itemsToOrder ? currentActivity.itemsToOrder.join(' -> ') : 'Activity completed'),
            studentAnswer: studentAnswer || 'N/A',
            isCorrect,
            points: qPoints,
            earnedPoints: isCorrect ? qPoints : 0
        };

        const updatedHistory = [...answerHistory, historyItem];
        setAnswerHistory(updatedHistory);

        if (isCorrect) {
>>>>>>> Stashed changes
            speechService.playCorrect();
            triggerMascotVoice(feedbackText || "Correct! Great job!", 1.6, 1.1);
            triggerMascotAnimation('happy');
        } else {
            speechService.playIncorrect();
<<<<<<< Updated upstream
            triggerMascotVoice(feedbackText || "Oops! Try again next time.", 1.5, 0.9);
=======
            triggerMascotVoice(feedbackText || 'Oops! Review the answer and keep going!', 1.5, 0.9);
>>>>>>> Stashed changes
            triggerMascotAnimation('sad');
        }

        setTimeout(async () => {
            setShowFeedback(false);
            
            if (currentQuestionIndex < totalQuestions - 1) {
                setCurrentQuestionIndex(currentQuestionIndex + 1);
            } else {
<<<<<<< Updated upstream
                // Navigate to score page and pass the final score
                const finalScore = isCorrect ? score + 1 : score;
                const finalHistory = [...answerHistory, historyItem];
                navigate('/score', { state: { score: finalScore, total: totalQuestions, answerHistory: finalHistory } });
            }
        }, 3000); // Wait 3 seconds to hear the voice before moving on
=======
                const localCorrectCount = updatedHistory.filter((h) => h.isCorrect).length;
                const earnedMarks = updatedHistory.reduce((sum, h) => sum + (h.earnedPoints || 0), 0);
                const computedTotalMarks = updatedHistory.reduce((sum, h) => sum + (h.points || 1), 0);
                const fallbackTotalMarks = Math.max(computedTotalMarks, Number(activityMeta?.totalMarks || 0)) || totalQuestions;
                const finalEarnedMarks = computedTotalMarks > 0 && fallbackTotalMarks !== computedTotalMarks
                    ? Math.round((earnedMarks / computedTotalMarks) * fallbackTotalMarks)
                    : earnedMarks;
                const fallbackPct = fallbackTotalMarks > 0
                    ? Math.round((finalEarnedMarks / fallbackTotalMarks) * 100)
                    : Math.round((localCorrectCount / totalQuestions) * 100);
                const elapsedMins = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));

                // Analyze submitted answers via Answer Analysis API (forwards score to Progress Tracking Service)
                const analysisResult = await analyzeActivityAnswers({
                    user,
                    activityId: activityMeta?.activityId,
                    activityType: activityMeta?.activityType || 'MCQ',
                    source: 'CORE_MAP',
                    subjectName: activityMeta?.subject || activityMeta?.course || 'General',
                    courseId: activityMeta?.courseId,
                    moduleId: activityMeta?.moduleId,
                    levelNumber: activityMeta?.levelNumber || 1,
                    totalLevels: activityMeta?.totalLevels || 1,
                    timeSpentMins: elapsedMins,
                    syncProgress: !activityMeta?.isBuiltInStage && Boolean(activityMeta?.moduleId || activityMeta?.courseId),
                    questions: activities,
                    answerHistory: updatedHistory
                });

                const correctCount = analysisResult?.correctAnswers ?? localCorrectCount;
                const evaluatedEarned = analysisResult?.marksEarned ?? finalEarnedMarks;
                const evaluatedTotalMarks = analysisResult?.totalPossibleMarks > 0
                    ? analysisResult.totalPossibleMarks
                    : fallbackTotalMarks;
                const percentage = analysisResult?.scorePercentage !== undefined
                    ? Math.round(Number(analysisResult.scorePercentage))
                    : fallbackPct;

                // Record attempt history in Activity Service (non-blocking)
                if (activityMeta?.activityId) {
                    aiService
                        .submitActivity({
                            activityId: activityMeta.activityId,
                            studentId: resolveStudentUserId(user),
                            source: 'MANUAL',
                            answers: updatedHistory.map((h) => h.studentAnswer)
                        })
                        .catch((e) => console.warn('Submit activity attempt failed:', e));
                }

                navigate('/score', {
                    state: {
                        ...(activityMeta || {}),
                        attemptKey: `map-${activityMeta?.activityId || 'act'}-${Date.now()}`,
                        score: correctCount,
                        total: totalQuestions,
                        earnedMarks: evaluatedEarned,
                        totalMarks: evaluatedTotalMarks,
                        percentage,
                        timeSpentMins: elapsedMins,
                        answerHistory: updatedHistory,
                        analysisResult,
                        weakness: activityMeta?.module || activityMeta?.activityTitle || undefined
                    }
                });
            }
        }, 2000);
>>>>>>> Stashed changes
    };

    if (noActivityFound) {
        return (
            <div className="activity-player-page" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                <div className="glass-panel" style={{ padding: '2rem', maxWidth: '480px' }}>
                    <h2>Select an Activity from the Map</h2>
                    <p style={{ margin: '0.75rem 0 1.25rem' }}>
                        Choose a Content Creator uploaded activity on the Activity Map to begin scoring and earning batches.
                    </p>
                    <button className="btn-primary" onClick={() => navigate('/activity-map')}>
                        Go to Activity Map
                    </button>
                </div>
            </div>
        );
    }

    if (!activities || activities.length === 0) {
        return (
            <div className="activity-player-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
                <h2>Loading Activity...</h2>
            </div>
        );
    }

    return (
        <div className="activity-player-page">
            <div className="player-header glass-panel">
<<<<<<< Updated upstream
                <div className="progress-stats">
                    <span>Question {currentQuestionIndex + 1} / {totalQuestions}</span>
                    <div className="player-progress-bar">
                        <div className="player-progress-fill" style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}></div>
=======
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                        className="back-btn"
                        onClick={() => navigate('/activity-map', { state: activityMeta || undefined })}
                        title="Back to Activity Map"
                        aria-label="Back to Activity Map"
                    >
                        <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
                    </button>
                    <div className="progress-stats">
                        <span>
                            {activityMeta?.activityTitle ? `${activityMeta.activityTitle} • ` : ''}
                            Question {currentQuestionIndex + 1} / {totalQuestions}
                        </span>
                        <div className="player-progress-bar">
                            <div
                                className="player-progress-fill"
                                style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
                            ></div>
                        </div>
>>>>>>> Stashed changes
                    </div>
                </div>
                {timeLeft !== null && (
                    <div className="timer-badge glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: timeLeft <= 5 ? 'rgba(255, 71, 111, 0.4)' : 'rgba(0, 0, 0, 0.2)', padding: '8px 20px', borderRadius: '20px', color: timeLeft <= 5 ? '#ffb3c1' : 'white', fontWeight: 'bold', fontSize: '1.2rem', border: `2px solid ${timeLeft <= 5 ? '#ef476f' : 'transparent'}`, transition: 'all 0.3s' }}>
                        <AppIcon icon="twemoji:hourglass-done" /> 
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </div>
                )}
                <button className="voice-btn-large" onClick={handleReadQuestion}>
                    <AppIcon icon="twemoji:speaker-high-volume" /> Read
                </button>
            </div>

            <div className="question-card glass-panel" style={{ padding: '2rem', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* We pass the current activity to the Renderer */}
                <ActivityRenderer 
                    key={currentActivity.id || currentQuestionIndex}
                    activity={currentActivity} 
                    onAnswerSubmit={handleAnswerSubmit} 
                />
            </div>

            {/* The Submit button is now handled INSIDE the specific UI components (MCQActivity, etc) */}
            <div className="player-footer">
                <div></div>
                {/* Keep footer structure for layout consistency if needed */}
            </div>

            {showFeedback && (
                <div className={`feedback-overlay ${feedbackData.isCorrect ? 'correct' : 'wrong'}`}>
                    <div className="feedback-content">
                        {feedbackData.isCorrect ? (
                            <><AppIcon icon="twemoji:party-popper" /> {feedbackData.text}</>
                        ) : (
                            <><AppIcon icon="twemoji:light-bulb" /> {feedbackData.text}</>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActivityPlayer;
