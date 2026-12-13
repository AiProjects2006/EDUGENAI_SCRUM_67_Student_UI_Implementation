<<<<<<< Updated upstream
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import './ActivityGenerator.css';
import PlayButton from './PlayButton';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';

const ActivityGenerator = () => {
    const navigate = useNavigate();
    const { triggerMascotVoice } = useOceanAudio();
    const [step, setStep] = useState(1);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (isGenerating) {
            triggerMascotVoice("Bubbles is generating your magical activity! Gathering sea crystals!");
        } else if (step === 1) {
            triggerMascotVoice("Step 1. Choose your activity type!");
        } else if (step === 2) {
            triggerMascotVoice("Great! Now choose a difficulty level!");
        } else if (step === 3) {
            triggerMascotVoice("Almost there! How many questions do you want?");
        }
    }, [step, isGenerating, triggerMascotVoice]);

    const [selectedType, setSelectedType] = useState('');
    const [selectedDiff, setSelectedDiff] = useState('');
    const [selectedCount, setSelectedCount] = useState('');
    const [customCount, setCustomCount] = useState('');

    const handleNext = () => {
        if (step === 1 && !selectedType) {
            triggerMascotVoice("Please select an activity type first.");
            setTimeout(() => alert("Please select an activity type first."), 100);
            return;
        }
        if (step === 2 && !selectedDiff) {
            triggerMascotVoice("Please select a difficulty level first.");
            setTimeout(() => alert("Please select a difficulty level first."), 100);
            return;
        }
        setStep(step + 1);
    };

    const handleGenerate = () => {
        if (step === 3 && !selectedCount) {
            triggerMascotVoice("Please select or enter a question count first.");
            setTimeout(() => alert("Please select or enter a question count first."), 100);
            return;
        }
        if (step === 3 && selectedCount === 'custom' && (!customCount || parseInt(customCount, 10) <= 0)) {
            triggerMascotVoice("Please enter a valid number greater than zero.");
            setTimeout(() => alert("Please enter a valid number greater than zero."), 100);
            return;
        }

        setIsGenerating(true);
        setTimeout(() => {
            const finalCount = selectedCount === 'custom' ? parseInt(customCount, 10) : parseInt(selectedCount, 10);
            navigate('/generate-activity-activity', { state: { type: selectedType, diff: selectedDiff, count: finalCount } });
        }, 3000);
    };

    const renderStep = () => {
        if (isGenerating) {
            return (
                <div className="generating-view">
                    <div className="loading-spinner"></div>
                    <h3>Bubbles is generating your magical activity!</h3>
                    <p>Gathering sea crystals... <AppIcon icon="twemoji:gem-stone" /></p>
                </div>
            );
        }

        switch(step) {
            case 1:
                const activityTypes = [
                    'Multiple Choice Questions (MCQ)', 'Quiz', 'True/False', 'Structured Essay',
                    'Fill in the Blanks', 'Match the Following', 'Sorting', 'Drag and Drop',
                    'Poll', 'Short Answer', 'Hotspot Activity', 'Problem Solving Exercise',
                    'Application-Based Questions', 'Timed Quiz', 'Challenge Quiz'
                ];
                return (
                    <div className="generator-step" key={step}>
                        <h3>Step 1: Choose Activity Type</h3>
                        <div className="type-grid">
                            {activityTypes.map(type => (
                                <div
                                    key={type}
                                    className={`type-bubble glass-panel ${selectedType === type ? 'selected' : ''}`}
                                    onClick={() => setSelectedType(type)}
                                    onMouseEnter={() => triggerMascotVoice(type)}
                                >
                                    {type}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="generator-step" key={step}>
                        <h3>Step 2: Choose Difficulty</h3>
                        <div className="difficulty-grid">
                            <div className={`diff-card glass-panel easy ${selectedDiff === 'easy' ? 'selected' : ''}`} onClick={() => setSelectedDiff('easy')} onMouseEnter={() => triggerMascotVoice('Easy')}>Easy <AppIcon icon="twemoji:tropical-fish" /></div>
                            <div className={`diff-card glass-panel medium ${selectedDiff === 'medium' ? 'selected' : ''}`} onClick={() => setSelectedDiff('medium')} onMouseEnter={() => triggerMascotVoice('Medium')}>Medium <AppIcon icon="twemoji:dolphin" /></div>
                            <div className={`diff-card glass-panel hard ${selectedDiff === 'hard' ? 'selected' : ''}`} onClick={() => setSelectedDiff('hard')} onMouseEnter={() => triggerMascotVoice('Hard')}>Hard <AppIcon icon="twemoji:shark" /></div>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="generator-step" key={step}>
                        <h3>Step 3: Question Count</h3>
                        <div className="count-grid">
                            {[5, 10, 15, 20].map(count => (
                                <div
                                    key={count}
                                    className={`count-bubble glass-panel ${selectedCount === count ? 'selected' : ''}`}
                                    onClick={() => { setSelectedCount(count); setCustomCount(''); }}
                                    onMouseEnter={() => triggerMascotVoice(`${count} questions`)}
                                >
                                    {count}
                                </div>
                            ))}
                            <div className={`count-bubble glass-panel custom-count ${selectedCount === 'custom' ? 'selected' : ''}`} onMouseEnter={() => triggerMascotVoice('Custom number of questions')}>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Custom..."
                                    value={customCount}
                                    onChange={(e) => {
                                        setCustomCount(e.target.value);
                                        setSelectedCount('custom');
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="generator-page">
            <div className="generator-card glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                <div className="header-content" style={{ marginBottom: '2rem' }}>
                    {step === 1 && (
                        <button className="back-btn" onClick={() => navigate('/notes')} aria-label="Go Back">
                            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
                        </button>
                    )}
                    <h2 style={{ margin: 0 }}><AppIcon icon="twemoji:sparkles" /> AI Activity Generator</h2>
                </div>

                {!isGenerating && (
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }}></div>
                    </div>
                )}

                <div className="step-content">
                    {renderStep()}
                </div>

                {!isGenerating && (
                    <div className="generator-footer">
                        {step > 1 ? (
                            <button className="btn-secondary" onClick={() => setStep(step - 1)}>Previous</button>
                        ) : <div></div>}

                        {step < 3 ? (
                            <button className="btn-primary" onClick={handleNext}>Next</button>
                        ) : (
                            <button className="btn-primary generate-btn" onClick={handleGenerate}>Generate Activity <AppIcon icon="twemoji:rocket" /></button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActivityGenerator;
=======
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import './ActivityGenerator.css';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import aiService, { getQuestionTypeMeta } from '../../../services/AIService';
import { fetchModuleSlides } from '../../../services/CourseService';

const ActivityGenerator = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice } = useOceanAudio();

    const preselectType = location.state?.preselectType || '';
    const [step, setStep] = useState(preselectType ? 2 : 1);
    const [isGenerating, setIsGenerating] = useState(false);

    const [selectedType, setSelectedType] = useState(preselectType);
    const [selectedDiff, setSelectedDiff] = useState('');
    const [selectedCount, setSelectedCount] = useState('');
    const [customCount, setCustomCount] = useState('');

    const courseTitle = location.state?.course || '';
    const moduleTitle = location.state?.module || '';
    const moduleId = location.state?.moduleId || null;
    const courseId = location.state?.courseId || null;

    useEffect(() => {
        if (isGenerating) {
            triggerMascotVoice("Bubbles is generating your magical activity! Gathering sea crystals!");
        } else if (step === 1) {
            triggerMascotVoice("Step 1. Choose your activity type!");
        } else if (step === 2) {
            triggerMascotVoice("Great! Now choose a difficulty level!");
        } else if (step === 3) {
            triggerMascotVoice("Almost there! How many questions do you want?");
        }
    }, [step, isGenerating, triggerMascotVoice]);

    const handleNext = () => {
        if (step === 1 && !selectedType) {
            triggerMascotVoice("Please select an activity type first.");
            setTimeout(() => alert("Please select an activity type first."), 100);
            return;
        }
        if (step === 2 && !selectedDiff) {
            triggerMascotVoice("Please select a difficulty level first.");
            setTimeout(() => alert("Please select a difficulty level first."), 100);
            return;
        }
        setStep(step + 1);
    };

    const handleGenerate = async () => {
        if (step === 3 && !selectedCount) {
            triggerMascotVoice("Please select or enter a question count first.");
            setTimeout(() => alert("Please select or enter a question count first."), 100);
            return;
        }
        if (step === 3 && selectedCount === 'custom' && (!customCount || parseInt(customCount, 10) <= 0)) {
            triggerMascotVoice("Please enter a valid number greater than zero.");
            setTimeout(() => alert("Please enter a valid number greater than zero."), 100);
            return;
        }

        setIsGenerating(true);
        const finalCount = selectedCount === 'custom' ? parseInt(customCount, 10) : parseInt(selectedCount, 10);
        const dynamicSubject = location.state?.subject || courseTitle || 'General';
        const dynamicTopic = moduleTitle || courseTitle || 'Lesson Review';

        let lessonContent = null;
        if (moduleId || moduleTitle) {
            try {
                const slides = await fetchModuleSlides(moduleId, moduleTitle, courseId, courseTitle);
                if (Array.isArray(slides) && slides.length > 0) {
                    lessonContent = slides
                        .map((s) => `${s.title || ''}: ${s.content || ''}`)
                        .join('\n\n')
                        .slice(0, 6000);
                }
            } catch (_) {}
        }

        try {
            const result = await aiService.generateActivity({
                moduleId: moduleId || 1,
                courseId: courseId || null,
                subject: dynamicSubject,
                topic: dynamicTopic,
                activityType: selectedType,
                difficulty: selectedDiff,
                count: finalCount,
                lessonContent
            });

            if (result.success && result.formattedQuestions && result.formattedQuestions.length > 0) {
                const meta = getQuestionTypeMeta(selectedType);
                if (moduleId || moduleTitle) {
                    aiService.saveGeneratedModuleActivity({
                        activityId: result.data?.activityId || null,
                        moduleId,
                        moduleTitle: dynamicTopic,
                        courseId,
                        courseTitle,
                        subject: dynamicSubject,
                        activityType: selectedType,
                        difficulty: selectedDiff,
                        title: result.data?.title || `${dynamicTopic} — ${meta.shortLabel}`,
                        questions: result.formattedQuestions
                    });
                }

                navigate('/generate-activity-activity', {
                    state: {
                        type: selectedType,
                        diff: selectedDiff,
                        count: finalCount,
                        module: dynamicTopic,
                        course: courseTitle,
                        subject: dynamicSubject,
                        moduleId,
                        courseId,
                        generatedActivity: result.data,
                        generatedQuestions: result.formattedQuestions
                    }
                });
                return;
            }
        } catch (err) {
            console.warn('Backend generation failed, utilizing fallback:', err);
        }

        // Fallback navigation
        setTimeout(() => {
            navigate('/generate-activity-activity', {
                state: {
                    type: selectedType,
                    diff: selectedDiff,
                    count: finalCount,
                    module: dynamicTopic,
                    course: courseTitle,
                    subject: dynamicSubject,
                    moduleId,
                    courseId,
                    persistFallbackToModule: Boolean(moduleId || moduleTitle)
                }
            });
        }, 900);
    };

    const renderStep = () => {
        if (isGenerating) {
            return (
                <div className="generating-view">
                    <div className="loading-spinner"></div>
                    <h3>Bubbles is generating your {selectedType || 'magical'} activity!</h3>
                    {moduleTitle && (
                        <p style={{ fontWeight: 700, color: '#fde68a' }}>
                            Saving into {courseTitle ? `${courseTitle} • ` : ''}{moduleTitle}
                        </p>
                    )}
                    <p>Gathering sea crystals... <AppIcon icon="twemoji:gem-stone" /></p>
                </div>
            );
        }

        switch (step) {
            case 1: {
                const activityTypes = [
                    'Multiple Choice Questions (MCQ)', 'True/False',
                    'Fill in the Blanks', 'Match the Following', 'Sorting', 'Drag and Drop',
                    'Poll', 'Short Answer', 'Hotspot Activity', 'Problem Solving Exercise',
                    'Application-Based Questions'
                ];
                return (
                    <div className="generator-step" key={step}>
                        <h3>Step 1: Choose Question / Activity Type</h3>
                        <div className="type-grid">
                            {activityTypes.map((type) => {
                                const meta = getQuestionTypeMeta(type);
                                return (
                                    <div
                                        key={type}
                                        className={`type-bubble glass-panel ${selectedType === type ? 'selected' : ''}`}
                                        onClick={() => setSelectedType(type)}
                                        onMouseEnter={() => triggerMascotVoice(type)}
                                    >
                                        <span style={{ marginRight: '6px' }}><AppIcon icon={meta.icon} /></span>
                                        {type}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            }
            case 2:
                return (
                    <div className="generator-step" key={step}>
                        <h3>Step 2: Choose Difficulty ({selectedType})</h3>
                        <div className="difficulty-grid">
                            <div className={`diff-card glass-panel easy ${selectedDiff === 'easy' ? 'selected' : ''}`} onClick={() => setSelectedDiff('easy')} onMouseEnter={() => triggerMascotVoice('Easy')}>Easy <AppIcon icon="twemoji:tropical-fish" /></div>
                            <div className={`diff-card glass-panel medium ${selectedDiff === 'medium' ? 'selected' : ''}`} onClick={() => setSelectedDiff('medium')} onMouseEnter={() => triggerMascotVoice('Medium')}>Medium <AppIcon icon="twemoji:dolphin" /></div>
                            <div className={`diff-card glass-panel hard ${selectedDiff === 'hard' ? 'selected' : ''}`} onClick={() => setSelectedDiff('hard')} onMouseEnter={() => triggerMascotVoice('Hard')}>Hard <AppIcon icon="twemoji:shark" /></div>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="generator-step" key={step}>
                        <h3>Step 3: Question Count</h3>
                        <div className="count-grid">
                            {[5, 10, 15, 20].map((count) => (
                                <div
                                    key={count}
                                    className={`count-bubble glass-panel ${selectedCount === count ? 'selected' : ''}`}
                                    onClick={() => { setSelectedCount(count); setCustomCount(''); }}
                                    onMouseEnter={() => triggerMascotVoice(`${count} questions`)}
                                >
                                    {count}
                                </div>
                            ))}
                            <div className={`count-bubble glass-panel custom-count ${selectedCount === 'custom' ? 'selected' : ''}`} onMouseEnter={() => triggerMascotVoice('Custom number of questions')}>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Custom..."
                                    value={customCount}
                                    onChange={(e) => {
                                        setCustomCount(e.target.value);
                                        setSelectedCount('custom');
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="generator-page">
            <div className="generator-card glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                <div className="header-content" style={{ marginBottom: '1rem' }}>
                    {step === 1 && (
                        <button
                            className="back-btn"
                            onClick={() =>
                                moduleTitle || courseTitle
                                    ? navigate('/notes', { state: location.state })
                                    : navigate(-1)
                            }
                            aria-label="Go Back"
                        >
                            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
                        </button>
                    )}
                    <h2 style={{ margin: 0 }}><AppIcon icon="twemoji:sparkles" /> Multi-Agent Question Generator</h2>
                </div>

                {(courseTitle || moduleTitle) && (
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 16px',
                            borderRadius: '999px',
                            background: 'rgba(16, 185, 129, 0.25)',
                            border: '1px solid rgba(52, 211, 153, 0.6)',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            marginBottom: '1.25rem'
                        }}
                    >
                        <AppIcon icon="twemoji:books" />
                        <span>
                            {courseTitle ? `${courseTitle}` : 'Course'}
                            {moduleTitle ? ` • ${moduleTitle}` : ''}
                        </span>
                    </div>
                )}

                {!isGenerating && (
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }}></div>
                    </div>
                )}

                <div className="step-content">
                    {renderStep()}
                </div>

                {!isGenerating && (
                    <div className="generator-footer">
                        {step > 1 ? (
                            <button className="btn-secondary" onClick={() => setStep(step - 1)}>Previous</button>
                        ) : <div></div>}

                        {step < 3 ? (
                            <button className="btn-primary" onClick={handleNext}>Next</button>
                        ) : (
                            <button className="btn-primary generate-btn" onClick={handleGenerate}>
                                Generate & Save to Module <AppIcon icon="twemoji:rocket" />
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActivityGenerator;
>>>>>>> Stashed changes
