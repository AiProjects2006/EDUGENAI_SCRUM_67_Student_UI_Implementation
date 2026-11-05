import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import speechService from '../../../services/SpeechService';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import ActivityRenderer from '../../../components/activity-types/ActivityRenderer';
import '../activity-player/ActivityPlayer.css';
import aiService, { getQuestionTypeMeta, normalizeActivityEnum, RENDERER_TYPE_MAP } from '../../../services/AIService';

const GenerateActivityActivity = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice, triggerMascotAnimation } = useOceanAudio();

    // Dynamic state from the generator or module page
    const {
        type,
        diff,
        count,
        course: courseTitle = 'Course',
        module: moduleTitle = 'Module Overview',
        subject: courseSubject = 'General',
        moduleId: modId = null,
        courseId = null,
        persistFallbackToModule = false
    } = location.state || {};
    const requestedCount = count || 5;

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [activities, setActivities] = useState([]);
    const [score, setScore] = useState(0);
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackData, setFeedbackData] = useState({ isCorrect: false, text: '' });
    const [answerHistory, setAnswerHistory] = useState([]);
    const [timeLeft, setTimeLeft] = useState(null);

    const currentActivity = activities[currentQuestionIndex];
    const totalQuestions = activities.length;

    // Timer logic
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
            handleAnswerSubmit(false, "Time's up!", "Ran out of time");
            return;
        }

        const timerId = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, showFeedback]);

    // Load real Multi-Agent generated questions or synthesize rich fallback questions for all 15 question types
    useEffect(() => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setAnswerHistory([]);
        setShowFeedback(false);

        // 1. If real AI-generated questions were passed from the generator or module card, use them directly
        if (
            location.state?.generatedQuestions &&
            Array.isArray(location.state.generatedQuestions) &&
            location.state.generatedQuestions.length > 0
        ) {
            setActivities(location.state.generatedQuestions);
            return;
        }

        const enumType = normalizeActivityEnum(type || 'MCQ');
        const mapType = RENDERER_TYPE_MAP[enumType] || enumType || 'MCQ';
        const meta = getQuestionTypeMeta(enumType);

        // 2. Check if a matching activity of this type exists for this Course & Module in localStorage
        try {
            const rawPub = localStorage.getItem('published_activities');
            if (rawPub) {
                const pubList = JSON.parse(rawPub);
                const found = pubList.find(
                    (a) =>
                        aiService.matchesModuleScope(a, {
                            moduleId: modId,
                            moduleTitle,
                            courseId,
                            courseTitle
                        }) &&
                        (!type || normalizeActivityEnum(a.activityType) === enumType)
                );
                if (found && Array.isArray(found.questions) && found.questions.length > 0) {
                    const formatted = aiService.formatQuestionsForRenderer(
                        { title: found.title || moduleTitle, questions: found.questions },
                        enumType
                    );
                    if (formatted.length > 0) {
                        setActivities(formatted.slice(0, requestedCount));
                        return;
                    }
                }
            }
        } catch (_) {}

        // 3. Synthesize rich fallback questions tailored to the Course & Module for all 15 question types
        const dynamicQuestions = [];
        for (let i = 1; i <= requestedCount; i++) {
            if (mapType === 'TRUE_FALSE') {
                const isTrueStatement = i % 2 === 1;
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'TRUE_FALSE',
                    rawActivityType: enumType,
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: isTrueStatement
                        ? `${moduleTitle} is a foundational topic studied in ${courseTitle} (Concept ${i}).`
                        : `${moduleTitle} has zero connection to any concept taught in ${courseTitle} (Check ${i}).`,
                    options: ['True', 'False'],
                    correctAnswer: isTrueStatement ? 'True' : 'False',
                    correctFeedback: 'Great job! That is correct!',
                    incorrectFeedback: `Remember: this statement is ${isTrueStatement ? 'True' : 'False'}.`,
                    points: 2
                });
            } else if (mapType === 'FILL_BLANKS') {
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'FILL_BLANKS',
                    rawActivityType: enumType,
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `In ${courseTitle}, mastering ${moduleTitle} requires understanding its core ______ clearly.`,
                    correctAnswer: 'principles',
                    correctFeedback: 'Well done! You filled in the blank correctly!',
                    incorrectFeedback: 'The missing word is "principles".',
                    points: 2
                });
            } else if (mapType === 'MATCH_FOLLOWING') {
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'MATCH_FOLLOWING',
                    rawActivityType: 'MATCHING',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `Match each ${moduleTitle} term on the left with its correct explanation on the right:`,
                    leftItems: [
                        { id: 'L1', text: `${moduleTitle} Definition` },
                        { id: 'L2', text: `Practical Example ${i}` },
                        { id: 'L3', text: `${courseTitle} Outcome` }
                    ],
                    rightItems: [
                        { id: 'R1', text: `Explains the core meaning of ${moduleTitle}` },
                        { id: 'R2', text: `Shows how ${moduleTitle} works in daily life` },
                        { id: 'R3', text: `Demonstrates mastery in ${courseTitle}` }
                    ],
                    matchingAnswers: { L1: 'R1', L2: 'R2', L3: 'R3' },
                    correctFeedback: 'Awesome! Every pair is matched accurately!',
                    incorrectFeedback: 'Review each term and its matching meaning carefully.',
                    points: 2
                });
            } else if (mapType === 'SORTING') {
                const cat1 = `${moduleTitle} Core Ideas`;
                const cat2 = `Supporting Examples`;
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'SORTING',
                    rawActivityType: 'SORTING',
                    typeLabel: meta.label,
                    sortMode: 'category',
                    icon: meta.icon,
                    question: `Sort the following cards into the correct categories for ${moduleTitle}:`,
                    categories: [cat1, cat2],
                    items: [
                        { name: `Main Rule of ${moduleTitle}`, category: cat1, icon: 'twemoji:star' },
                        { name: `Key Property #${i}`, category: cat1, icon: 'twemoji:sparkles' },
                        { name: `Classroom Activity #${i}`, category: cat2, icon: 'twemoji:books' },
                        { name: `Real-Life Observation #${i}`, category: cat2, icon: 'twemoji:magnifying-glass-tilted-right' }
                    ],
                    correctFeedback: 'Incredible! All items sorted into the right categories!',
                    incorrectFeedback: 'Check which items are core rules vs supporting examples.',
                    points: 2
                });
            } else if (mapType === 'DRAG_DROP') {
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'DRAG_DROP',
                    rawActivityType: 'DRAG_DROP',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `Arrange the learning stages of ${moduleTitle} in the proper order from start to finish:`,
                    itemsToOrder: [
                        `Observe the main idea of ${moduleTitle}`,
                        `Identify key parts and vocabulary`,
                        `Test the concept with a hands-on example`,
                        `Summarize your findings for ${courseTitle}`
                    ],
                    correctFeedback: 'Perfect sequence! You ordered every step properly!',
                    incorrectFeedback: 'Think about which stage happens first, next, and last.',
                    points: 2
                });
            } else if (mapType === 'HOTSPOT') {
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'HOTSPOT',
                    rawActivityType: 'HOTSPOT',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `Click the hotspot pin that marks the Primary Core Zone of ${moduleTitle}:`,
                    imageDescription: `Concept Diagram for ${moduleTitle} (${courseTitle})`,
                    correctRegion: `Primary ${moduleTitle} Zone`,
                    regions: [
                        { id: 'r1', label: `Outer Margin`, x: 25, y: 28, isCorrect: false },
                        { id: 'r2', label: `Primary ${moduleTitle} Zone`, x: 52, y: 55, isCorrect: true },
                        { id: 'r3', label: `Secondary Layer`, x: 76, y: 34, isCorrect: false },
                        { id: 'r4', label: `Background Reference`, x: 32, y: 78, isCorrect: false }
                    ],
                    correctFeedback: 'Spot on! You pinpointed the right region on the diagram!',
                    incorrectFeedback: `Look for the "Primary ${moduleTitle} Zone" pin on the diagram.`,
                    points: 2
                });
            } else if (mapType === 'STRUCTURED_ESSAY') {
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'STRUCTURED_ESSAY',
                    rawActivityType: 'ESSAY',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    passage: `${moduleTitle} is an important lesson in ${courseTitle}. It helps learners connect key concepts, vocabulary, and observations to real-world situations around us.`,
                    question: `Based on the reading above, explain how ${moduleTitle} helps us in ${courseTitle}.`,
                    expectedAnswer: `${moduleTitle} connects key concepts and observations to real-world situations in ${courseTitle}.`,
                    keywords: [moduleTitle.split(' ')[0] || 'concept', 'real-world', 'observations'],
                    correctAnswer: 'Any',
                    correctFeedback: 'Wonderful structured response! Clear explanation!',
                    incorrectFeedback: 'Write at least one full sentence using ideas from the passage.',
                    points: 2
                });
            } else if (mapType === 'SHORT_ANSWER' || mapType === 'CHALLENGE_QUIZ' || mapType === 'PROBLEM_SOLVING') {
                const factorA = 4 + i;
                const factorB = 5;
                const expectedAns = mapType === 'PROBLEM_SOLVING' ? String(factorA * factorB) : 'principles';
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: mapType,
                    rawActivityType: enumType,
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question:
                        mapType === 'PROBLEM_SOLVING'
                            ? `Problem ${i} (${moduleTitle}): A student groups ${factorA} sets with ${factorB} items in each set. How many items are there in total?`
                            : `What core word describes the main rules studied in ${moduleTitle} (Hint: starts with "p")?`,
                    correctAnswer: expectedAns,
                    expectedAnswer: expectedAns,
                    keywords: [expectedAns],
                    solutionSteps:
                        mapType === 'PROBLEM_SOLVING'
                            ? [
                                  `Identify number of sets = ${factorA}`,
                                  `Identify items per set = ${factorB}`,
                                  `Multiply ${factorA} × ${factorB} = ${factorA * factorB}`
                              ]
                            : [],
                    correctFeedback: 'Superb! Your answer is spot on!',
                    incorrectFeedback: `The expected answer was "${expectedAns}".`,
                    points: 2
                });
            } else if (mapType === 'TIMED_QUIZ') {
                const coreAnswer = `Core concept of ${moduleTitle} (#${i})`;
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'TIMED_QUIZ',
                    rawActivityType: 'TIMED_QUIZ',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `Beat the Clock! Which option accurately describes "${moduleTitle}" in ${courseTitle}?`,
                    options: [
                        coreAnswer,
                        `Unrelated topic outside ${courseTitle}`,
                        `Random guess without evidence`,
                        `Opposite rule from another subject`
                    ],
                    correctAnswer: coreAnswer,
                    timeLimitSeconds: 20,
                    correctFeedback: 'Fast and accurate! Awesome work!',
                    incorrectFeedback: `The right choice was "${coreAnswer}".`,
                    points: 2
                });
            } else if (mapType === 'POLL') {
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'POLL',
                    rawActivityType: 'POLL',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `Reflection Poll ${i}: Which part of ${moduleTitle} do you enjoy exploring most?`,
                    options: [
                        `Interactive Examples of ${moduleTitle}`,
                        `Visual Slides & Diagrams`,
                        `Hands-On Practice Questions`,
                        `Real-World Connections in ${courseTitle}`
                    ],
                    correctAnswer: `Interactive Examples of ${moduleTitle}`,
                    correctFeedback: 'Thank you for sharing your vote!',
                    incorrectFeedback: 'Thanks for participating!',
                    points: 2
                });
            } else if (mapType === 'APPLICATION') {
                const coreAnswer = `Apply ${moduleTitle} steps carefully and observe the result`;
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: 'APPLICATION',
                    rawActivityType: 'APPLICATION_BASED',
                    typeLabel: meta.label,
                    icon: meta.icon,
                    scenario: `During a ${courseTitle} class project, your team needs to use ${moduleTitle} to solve a practical challenge (#${i}).`,
                    question: `What is the best way for your team to apply ${moduleTitle} in this situation?`,
                    options: [
                        coreAnswer,
                        `Skip planning and guess randomly`,
                        `Ignore what was learned in ${moduleTitle}`,
                        `Change everything without checking results`
                    ],
                    correctAnswer: coreAnswer,
                    correctFeedback: 'Great real-world application of what you learned!',
                    incorrectFeedback: `Best approach: "${coreAnswer}".`,
                    points: 2
                });
            } else {
                const coreAnswer = `Essential idea of ${moduleTitle} (#${i})`;
                dynamicQuestions.push({
                    id: 1000 + i,
                    activityType: mapType,
                    rawActivityType: enumType,
                    typeLabel: meta.label,
                    icon: meta.icon,
                    question: `Which statement best represents "${moduleTitle}" in ${courseTitle}?`,
                    options: [
                        coreAnswer,
                        `Topic unrelated to ${moduleTitle}`,
                        `Incorrect assumption not in slides`,
                        `Unverified guess outside ${courseTitle}`
                    ],
                    correctAnswer: coreAnswer,
                    correctFeedback: 'Awesome work! That is the right answer!',
                    incorrectFeedback: `The correct answer is "${coreAnswer}".`,
                    points: 2
                });
            }
        }

        if (persistFallbackToModule && (modId || moduleTitle)) {
            aiService.saveGeneratedModuleActivity({
                moduleId: modId,
                moduleTitle,
                courseId,
                courseTitle,
                subject: courseSubject,
                activityType: enumType,
                difficulty: diff || 'MEDIUM',
                title: `${moduleTitle} — ${meta.shortLabel}`,
                questions: dynamicQuestions
            });
        }

        setActivities(dynamicQuestions);
    }, [type, requestedCount, location.state]);

    useEffect(() => {
        if (currentActivity && currentActivity.question) {
            const readableQuestion = currentActivity.question.replace(/_{3,}/g, 'blank');
            triggerMascotVoice(`Here is question ${currentQuestionIndex + 1}! ${readableQuestion}`);
        }
    }, [currentQuestionIndex, currentActivity, triggerMascotVoice]);

    const handleReadQuestion = () => {
        if (currentActivity && currentActivity.question) {
            const readableQuestion = currentActivity.question.replace(/_{3,}/g, 'blank');
            triggerMascotVoice(readableQuestion);
        }
    };

    const handleAnswerSubmit = (isCorrect, feedbackText, studentAnswer) => {
        setFeedbackData({ isCorrect, text: feedbackText });
        setShowFeedback(true);

        const expectedSummary =
            currentActivity.correctAnswer && currentActivity.correctAnswer !== 'Any'
                ? currentActivity.correctAnswer
                : currentActivity.itemsToOrder
                  ? currentActivity.itemsToOrder.join(' → ')
                  : currentActivity.expectedAnswer || 'Completed accurately';

        const historyItem = {
            question: currentActivity.question,
            icon: currentActivity.icon,
            correctAnswer: expectedSummary,
            studentAnswer: studentAnswer || 'N/A',
            isCorrect
        };

        setAnswerHistory((prev) => [...prev, historyItem]);

        if (isCorrect) {
            setScore((prev) => prev + 1);
            speechService.playCorrect();
            triggerMascotVoice(feedbackText || 'Correct! Great job!', 1.6, 1.1);
            triggerMascotAnimation('happy');
        } else {
            speechService.playIncorrect();
            triggerMascotVoice(feedbackText || 'Oops! Try again next time.', 1.5, 0.9);
            triggerMascotAnimation('sad');
        }

        setTimeout(() => {
            setShowFeedback(false);

            if (currentQuestionIndex < totalQuestions - 1) {
                setCurrentQuestionIndex((prev) => prev + 1);
            } else {
                const finalScore = isCorrect ? score + 1 : score;
                const finalHistory = [...answerHistory, historyItem];

                // Record attempt in backend Activity Service
                if (location.state?.generatedActivity) {
                    aiService
                        .submitActivity({
                            activityId: location.state?.generatedActivity?.activityId || 1,
                            generatedActivity: location.state?.generatedActivity,
                            answers: finalHistory.map((h) => h.studentAnswer)
                        })
                        .catch((e) => console.warn('Submit activity attempt logged:', e));
                }

                navigate('/generate-activity-score', {
                    state: {
                        score: finalScore,
                        total: totalQuestions,
                        answerHistory: finalHistory,
                        type,
                        diff,
                        count: totalQuestions,
                        course: courseTitle,
                        module: moduleTitle,
                        subject: courseSubject,
                        moduleId: modId,
                        courseId,
                        generatedQuestions: activities,
                        generatedActivity: location.state?.generatedActivity
                    }
                });
            }
        }, 2600);
    };

    if (!activities || activities.length === 0) {
        return (
            <div className="activity-player-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
                <h2>Loading your {type || 'Module'} Activity...</h2>
            </div>
        );
    }

    return (
        <div className="activity-player-page">
            <div className="player-header glass-panel">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {(modId || location.state?.module) && (
                        <button
                            className="back-btn"
                            onClick={() =>
                                navigate('/notes', {
                                    state: {
                                        course: courseTitle,
                                        courseId,
                                        module: moduleTitle,
                                        moduleId: modId,
                                        subject: courseSubject,
                                        focusActivities: true
                                    }
                                })
                            }
                            title="Back to Module"
                            aria-label="Back to Module"
                        >
                            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
                        </button>
                    )}
                    <div className="progress-stats">
                        <span>
                            {moduleTitle ? `${moduleTitle} • ` : ''}Question {currentQuestionIndex + 1} / {totalQuestions}
                        </span>
                        <div className="player-progress-bar">
                            <div
                                className="player-progress-fill"
                                style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                </div>

                {timeLeft !== null && (
                    <div
                        className="timer-badge glass-panel"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: timeLeft <= 5 ? 'rgba(255, 71, 111, 0.4)' : 'rgba(0, 0, 0, 0.2)',
                            padding: '8px 20px',
                            borderRadius: '20px',
                            color: timeLeft <= 5 ? '#ffb3c1' : 'white',
                            fontWeight: 'bold',
                            fontSize: '1.2rem',
                            border: `2px solid ${timeLeft <= 5 ? '#ef476f' : 'transparent'}`,
                            transition: 'all 0.3s'
                        }}
                    >
                        <AppIcon icon="twemoji:hourglass-done" />
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </div>
                )}

                <button className="voice-btn-large" onClick={handleReadQuestion}>
                    <AppIcon icon="twemoji:speaker-high-volume" /> Read
                </button>
            </div>

            <div
                className="question-card glass-panel"
                style={{
                    padding: '2rem',
                    minHeight: '400px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column'
                }}
            >
                <div
                    style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '1rem'
                    }}
                >
                    <h3 style={{ color: 'var(--golden-yellow)', margin: 0, fontSize: '1.1rem' }}>
                        {type ? `${type}${diff ? ` (${String(diff).toUpperCase()})` : ''}` : 'Module Activity'}
                    </h3>
                    {courseTitle && (
                        <span style={{ fontSize: '0.85rem', opacity: 0.85, fontWeight: 600 }}>
                            {courseTitle} • {moduleTitle}
                        </span>
                    )}
                </div>

                <ActivityRenderer
                    key={`${currentQuestionIndex}-${currentActivity.id}`}
                    activity={currentActivity}
                    onAnswerSubmit={handleAnswerSubmit}
                />
            </div>

            <div className="player-footer">
                <div></div>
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

export default GenerateActivityActivity;
