import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useUser } from '../../../context/UserContext';
import speechService from '../../../services/SpeechService';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import ActivityRenderer from '../../../components/activity-types/ActivityRenderer';
import { generatorMockActivities } from '../../../data/generatorMockActivities';
import '../activity-player/ActivityPlayer.css';
<<<<<<< Updated upstream
=======
import aiService, { getQuestionTypeMeta, normalizeActivityEnum, RENDERER_TYPE_MAP } from '../../../services/AIService';
import { analyzeActivityAnswers } from '../../../services/AnswerAnalysisService';
>>>>>>> Stashed changes

const GenerateActivityActivity = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice, triggerMascotAnimation } = useOceanAudio();
<<<<<<< Updated upstream
    
    // Dynamic state from the generator
    const { type, diff, count } = location.state || {};
=======
    const { user } = useUser();
    const startTimeRef = useRef(Date.now());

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
>>>>>>> Stashed changes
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
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timerId);
    }, [timeLeft, showFeedback]);

    // Mocking the AI Generation based on user selection
    useEffect(() => {
<<<<<<< Updated upstream
        // Map the long generator string to our mock activityType enum
        let mapType = 'MCQ';
        if (type === 'Multiple Choice Questions (MCQ)') mapType = 'MCQ';
        if (type === 'Quiz') mapType = 'QUIZ';
        if (type === 'True/False') mapType = 'TRUE_FALSE';
        if (type === 'Short Answer') mapType = 'SHORT_ANSWER';
        if (type === 'Structured Essay') mapType = 'STRUCTURED_ESSAY';
        if (type === 'Problem Solving Exercise') mapType = 'PROBLEM_SOLVING';
        if (type === 'Application-Based Questions') mapType = 'APPLICATION';
        if (type === 'Timed Quiz') mapType = 'TIMED_QUIZ';
        if (type === 'Challenge Quiz') mapType = 'CHALLENGE_QUIZ';
        if (type === 'Sorting') mapType = 'SORTING';
        if (type === 'Match the Following') mapType = 'MATCH_FOLLOWING';
        if (type === 'Fill in the Blanks') mapType = 'FILL_BLANKS';
        if (type === 'Hotspot Activity') mapType = 'HOTSPOT';
        if (type === 'Drag and Drop') mapType = 'DRAG_DROP';
        if (type === 'Poll') mapType = 'POLL';
        
        // Find matching activities in our generator mock database
        let generatedActivities = generatorMockActivities.filter(a => a.activityType === mapType);
        
        // If we don't have enough mock data for the requested count, just loop what we have 
        // to simulate a full quiz (or show less if we have none)
        if (generatedActivities.length > 0) {
            let fullQuiz = [];
            for (let i = 0; i < requestedCount; i++) {
                fullQuiz.push(generatedActivities[i % generatedActivities.length]);
=======
        setCurrentQuestionIndex(0);
        setScore(0);
        setAnswerHistory([]);
        setShowFeedback(false);
        startTimeRef.current = Date.now();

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

        // 2. Check if a matching student AI practice activity exists for this Course & Module
        try {
            const rawPub = localStorage.getItem('student_ai_activities');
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

        // 3. Synthesize rich fallback questions tailored to the Course & Module for all 11 question types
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
            } else if (mapType === 'SHORT_ANSWER' || mapType === 'PROBLEM_SOLVING') {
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
>>>>>>> Stashed changes
            }
            setActivities(fullQuiz);
        } else {
            // Fallback: Just show an unsupported block if we haven't mocked this type yet
            setActivities([{
                id: 999,
                activityType: mapType, // Will trigger the "Under Construction" UI in renderer
                question: `Generated ${type} Question`
            }]);
        }
    }, [type, requestedCount]);

    useEffect(() => {
        if (currentActivity && currentActivity.question) {
            const readableQuestion = currentActivity.question.replace(/______/g, 'blank');
            triggerMascotVoice(`Here is question ${currentQuestionIndex + 1}! ${readableQuestion}`);
        }
    }, [currentQuestionIndex, currentActivity, triggerMascotVoice]);

    const handleReadQuestion = () => {
        if (currentActivity && currentActivity.question) {
            const readableQuestion = currentActivity.question.replace(/______/g, 'blank');
            triggerMascotVoice(readableQuestion);
        }
    };

    const handleAnswerSubmit = (isCorrect, feedbackText, studentAnswer) => {
        setFeedbackData({ isCorrect, text: feedbackText });
        setShowFeedback(true);

        const historyItem = {
            question: currentActivity.question,
            icon: currentActivity.icon,
            correctAnswer: currentActivity.correctAnswer || (currentActivity.itemsToOrder ? currentActivity.itemsToOrder.join(', ') : 'Activity completed correctly'),
            studentAnswer: studentAnswer || 'N/A',
            isCorrect: isCorrect
        };
        
        setAnswerHistory(prev => [...prev, historyItem]);

        if (isCorrect) {
            setScore(prev => prev + 1);
            speechService.playCorrect();
            triggerMascotVoice(feedbackText || "Correct! Great job!", 1.6, 1.1);
            triggerMascotAnimation('happy');
        } else {
            speechService.playIncorrect();
            triggerMascotVoice(feedbackText || "Oops! Try again next time.", 1.5, 0.9);
            triggerMascotAnimation('sad');
        }

        setTimeout(async () => {
            setShowFeedback(false);
            
            if (currentQuestionIndex < totalQuestions - 1) {
                setCurrentQuestionIndex(currentQuestionIndex + 1);
            } else {
                const localFinalScore = isCorrect ? score + 1 : score;
                const finalHistory = [...answerHistory, historyItem];
<<<<<<< Updated upstream
                navigate('/generate-activity-score', { state: { score: finalScore, total: totalQuestions, answerHistory: finalHistory } });
=======
                const elapsedMins = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
                const earnedPracticeStars = localFinalScore > 0 ? localFinalScore * 5 : 0;

                const analysisResult = await analyzeActivityAnswers({
                    user,
                    activityId: location.state?.generatedActivity?.activityId || null,
                    activityType: type || 'MCQ',
                    source: 'AI_PRACTICE',
                    subjectName: courseSubject,
                    timeSpentMins: elapsedMins,
                    starsEarned: earnedPracticeStars,
                    syncProgress: true,
                    questions: activities,
                    answerHistory: finalHistory
                });

                const finalScore = analysisResult?.correctAnswers ?? localFinalScore;
                const analyzedPct = analysisResult?.scorePercentage !== undefined
                    ? Math.round(Number(analysisResult.scorePercentage))
                    : totalQuestions > 0
                        ? Math.round((finalScore / totalQuestions) * 100)
                        : 0;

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
                        attemptKey: `practice-${modId || 'gen'}-${Date.now()}`,
                        score: finalScore,
                        total: totalQuestions,
                        percentage: analyzedPct,
                        timeSpentMins: elapsedMins,
                        answerHistory: finalHistory,
                        analysisResult,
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
>>>>>>> Stashed changes
            }
        }, 3000);
    };

    if (!activities || activities.length === 0) {
        return (
            <div className="activity-player-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
                <h2>Loading your custom {type} Activity...</h2>
            </div>
        );
    }

    return (
        <div className="activity-player-page">
            <div className="player-header glass-panel">
                <div className="progress-stats">
                    <span>Question {currentQuestionIndex + 1} / {totalQuestions}</span>
                    <div className="player-progress-bar">
                        <div className="player-progress-fill" style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}></div>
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

            <div className="question-card glass-panel" style={{ padding: '2rem', minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <h3 style={{ color: 'var(--golden-yellow)', marginBottom: '2rem', fontSize: '1.2rem', alignSelf: 'flex-start' }}>
                    {type ? `${type} (${diff})` : 'Generated Activity'}
                </h3>
                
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
