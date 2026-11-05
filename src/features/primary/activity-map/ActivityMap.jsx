import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import speechService from '../../../services/SpeechService';
import { useOceanAudio } from '../../../context/AudioContext';
import { useSaved } from '../../../context/SavedContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import aiService, { getQuestionTypeMeta } from '../../../services/AIService';
import './ActivityMap.css';

const DEFAULT_CORAL_LEVELS = [
    { id: 1, type: 'mcq', status: 'current', stars: 0, label: 'Coral Trivia' },
    { id: 2, type: 'fill-blank', status: 'locked', stars: 0, label: 'Reef Spelling' },
    { id: 3, type: 'checkpoint', status: 'locked', stars: 0, isCheckpoint: true, label: 'Pearl Bridge' },
    { id: 4, type: 'matching', status: 'locked', stars: 0, label: 'Shell Matching' },
    { id: 5, type: 'short-answer', status: 'locked', stars: 0, label: 'Deep Sea Math' },
    { id: 6, type: 'boss', status: 'locked', stars: 0, isBoss: true, label: 'Kraken Challenge' }
];

const ActivityMap = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice } = useOceanAudio();
    const { saveItem, removeItem, isSaved } = useSaved();

    const [moduleContext, setModuleContext] = useState(() => {
        if (location.state?.moduleId || location.state?.module) {
            const ctx = {
                moduleId: location.state.moduleId || null,
                module: location.state.module || '',
                courseId: location.state.courseId || null,
                course: location.state.course || '',
                subject: location.state.subject || ''
            };
            sessionStorage.setItem('questModuleContext', JSON.stringify(ctx));
            return ctx;
        }
        try {
            const saved = sessionStorage.getItem('questModuleContext');
            return saved ? JSON.parse(saved) : null;
        } catch (_) {
            return null;
        }
    });

    const [dynamicLevels, setDynamicLevels] = useState(null);

    useEffect(() => {
        if (location.state?.moduleId || location.state?.module) {
            const ctx = {
                moduleId: location.state.moduleId || null,
                module: location.state.module || '',
                courseId: location.state.courseId || null,
                course: location.state.course || '',
                subject: location.state.subject || ''
            };
            setModuleContext(ctx);
            sessionStorage.setItem('questModuleContext', JSON.stringify(ctx));
        }
    }, [location.state]);

    useEffect(() => {
        let active = true;
        const loadModuleNodes = async () => {
            if (!moduleContext?.moduleId && !moduleContext?.module) {
                setDynamicLevels(null);
                return;
            }
            const acts = await aiService
                .fetchModuleActivities({
                    moduleId: moduleContext.moduleId,
                    moduleTitle: moduleContext.module,
                    courseId: moduleContext.courseId,
                    courseTitle: moduleContext.course
                })
                .catch(() => []);

            if (!active) return;

            if (Array.isArray(acts) && acts.length > 0) {
                const nodes = acts.slice(0, 5).map((act, idx) => {
                    const meta = getQuestionTypeMeta(act.activityType);
                    return {
                        id: idx + 1,
                        type: act.activityType,
                        icon: meta.icon,
                        label: `${meta.shortLabel} (${act.questions?.length || 0}Q)`,
                        questions: act.questions,
                        isCheckpoint: idx === 2 && acts.length >= 4,
                        isBoss: false
                    };
                });

                // Add Boss Challenge combining questions from all generated types in this module
                const bossQuestions = [];
                acts.forEach((act) => {
                    (act.questions || []).slice(0, 2).forEach((q, qIdx) => {
                        bossQuestions.push({ ...q, id: `boss-${act.id}-${qIdx}-${bossQuestions.length}` });
                    });
                });
                nodes.push({
                    id: nodes.length + 1,
                    type: 'BOSS',
                    icon: 'twemoji:pirate-flag',
                    label: `${moduleContext.module || 'Module'} Boss Quest`,
                    questions: bossQuestions,
                    isBoss: true
                });

                setDynamicLevels(nodes);
            } else {
                setDynamicLevels(null);
            }
        };

        loadModuleNodes();
        return () => {
            active = false;
        };
    }, [moduleContext]);

    useEffect(() => {
        if (moduleContext?.module) {
            triggerMascotVoice(`Welcome to the ${moduleContext.module} Quest Map! Complete each question type to reach the Boss Quest!`);
        } else {
            triggerMascotVoice("Welcome to the Coral Islands Map! Let's complete some activities to unlock the Treasure Cave!");
        }
    }, [triggerMascotVoice, moduleContext?.module]);

    const levelStorageKey = moduleContext?.moduleId
        ? `activeLevelId_mod_${moduleContext.moduleId}`
        : 'activeLevelId';
    const savedActiveLevel = parseInt(sessionStorage.getItem(levelStorageKey) || '1', 10);
    const [activeLevelId, setActiveLevelId] = useState(savedActiveLevel);

    useEffect(() => {
        setActiveLevelId(parseInt(sessionStorage.getItem(levelStorageKey) || '1', 10));
    }, [levelStorageKey]);

    useEffect(() => {
        sessionStorage.setItem(levelStorageKey, String(activeLevelId));
    }, [activeLevelId, levelStorageKey]);

    const baseLevels = dynamicLevels || DEFAULT_CORAL_LEVELS;

    const levels = baseLevels.map((lvl) => {
        // When showing generated module question types, allow playing any unlocked or generated question type!
        if (dynamicLevels) {
            if (lvl.id < activeLevelId) return { ...lvl, status: 'completed', stars: 3 };
            if (lvl.id === activeLevelId) return { ...lvl, status: 'current' };
            return { ...lvl, status: lvl.isBoss && activeLevelId < baseLevels.length ? 'locked' : 'current' };
        }
        if (lvl.id < activeLevelId) return { ...lvl, status: 'completed', stars: 3 };
        if (lvl.id === activeLevelId) return { ...lvl, status: 'current' };
        return { ...lvl, status: 'locked' };
    });

    const handleNodeClick = (clickedLevel) => {
        if (clickedLevel.status === 'locked') {
            speechService.playIncorrect();
            speechService.speak('This level is locked. Complete previous challenges first!');
            return;
        }

        sessionStorage.setItem('playingLevelId', String(clickedLevel.id));
        sessionStorage.setItem('playingTotalLevels', String(baseLevels.length));
        sessionStorage.setItem('playingLevelStorageKey', levelStorageKey);

        if (Array.isArray(clickedLevel.questions) && clickedLevel.questions.length > 0) {
            sessionStorage.setItem('playingModuleQuestions', JSON.stringify(clickedLevel.questions));
            sessionStorage.setItem('playingModuleNodeLabel', clickedLevel.label);
        } else {
            sessionStorage.removeItem('playingModuleQuestions');
            sessionStorage.removeItem('playingModuleNodeLabel');
        }

        navigate('/activity', { state: moduleContext || undefined });
    };

    const getNodeIcon = (level) => {
        if (level.isBoss) return 'twemoji:pirate-flag';
        if (level.icon && level.status !== 'locked') return level.icon;
        if (level.isCheckpoint) return 'twemoji:spiral-shell';
        if (level.status === 'locked') return 'twemoji:gem-stone';
        if (level.status === 'completed') return 'twemoji:star';
        return 'twemoji:bubbles';
    };

    return (
        <div className="activity-map-page">
            <div className="map-header ocean-card" style={{ padding: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>
                <div className="header-content">
                    <button
                        className="back-btn"
                        onClick={() =>
                            moduleContext?.module
                                ? navigate('/notes', { state: { ...moduleContext, focusActivities: true } })
                                : navigate('/generate-activity')
                        }
                        aria-label="Go Back"
                    >
                        <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
                    </button>
                    <h2 style={{ margin: 0 }}>
                        {moduleContext?.module
                            ? `${moduleContext.module} Quest Path`
                            : 'Coral Islands Path'}{' '}
                        <AppIcon icon="twemoji:coral" />
                    </h2>
                </div>
                <p style={{ marginTop: '0.5rem' }}>
                    {dynamicLevels
                        ? `${moduleContext.course ? `${moduleContext.course} • ` : ''}Play each generated question type in this module!`
                        : 'Complete activities to unlock the Treasure Cave!'}
                </p>
            </div>

            <div className="map-path-container" style={{ minHeight: `${Math.max(800, levels.length * 140)}px` }}>
                {/* SVG Path line behind nodes */}
                <svg className="path-line" viewBox="0 0 200 800" preserveAspectRatio="none">
                    <path d="M100,50 C180,150 20,250 100,350 C180,450 20,550 100,650 C150,720 80,780 100,800" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="12" strokeDasharray="20,20" />
                </svg>

                <div className="nodes-wrapper">
                    {levels.map((level, index) => (
                        <div
                            key={level.id}
                            className={`map-node ${level.status} ${level.isBoss ? 'boss-node' : ''} ${level.isCheckpoint ? 'checkpoint-node' : ''}`}
                            style={{
                                top: `${index * 130}px`,
                                left: index % 2 === 0 ? '60%' : '20%'
                            }}
                            onClick={() => handleNodeClick(level)}
                        >
                            <div className="node-icon">
                                <AppIcon icon={getNodeIcon(level)} />
                            </div>
                            <div className="node-label glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {level.label}
                                <div style={{ transform: 'scale(0.8)', zIndex: 100, position: 'relative', pointerEvents: 'auto' }}>
                                  <button
                                    className={`gamified-star-btn ${isSaved(level.id, 'Activities') ? 'saved' : ''}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      if (isSaved(level.id, 'Activities')) {
                                        removeItem(level.id, 'Activities');
                                      } else {
                                        saveItem({ id: level.id, type: 'Activities', title: level.label, icon: getNodeIcon(level) });
                                      }
                                    }}
                                    title="Save Activity"
                                  >
                                    <AppIcon icon="twemoji:star" />
                                  </button>
                                </div>
                            </div>
                            {level.status === 'completed' && !level.isCheckpoint && !level.isBoss && (
                                <div className="stars-earned">
                                    {Array(level.stars || 3).fill().map((_, i) => <AppIcon key={i} icon="twemoji:star" />)}
                                </div>
                            )}
                            {level.status === 'completed' && (level.isCheckpoint || level.isBoss) && (
                                <div className="badge-earned" title="Badge Unlocked!">
                                    <span className="icon"><AppIcon icon="twemoji:trophy" /></span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ActivityMap;
