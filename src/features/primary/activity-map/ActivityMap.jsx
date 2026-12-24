import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import speechService from '../../../services/SpeechService';
import { useOceanAudio } from '../../../context/AudioContext';
import { useSaved } from '../../../context/SavedContext';
import { useProgress } from '../../../context/ProgressContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import aiService, { getQuestionTypeMeta } from '../../../services/AIService';
import { fetchCourseModules } from '../../../services/CourseService';
import { OCEAN_STAGES, buildOceanStageMap, getStageQuestKey } from './oceanStages';
import './ActivityMap.css';

const hasMapContext = (state = {}) =>
    Boolean(state.moduleId || state.module || state.courseId || state.course);

const createMapContext = (state = {}) => ({
    moduleId: state.moduleId || null,
    module: state.module || '',
    courseId: state.courseId || null,
    course: state.course || '',
    subject: state.subject || '',
    from: state.from || ''
});

const ActivityMap = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { triggerMascotVoice } = useOceanAudio();
    const { saveItem, removeItem, isSaved } = useSaved();
    const { progress } = useProgress();

    const [moduleContext, setModuleContext] = useState(() => {
        if (hasMapContext(location.state)) {
            const ctx = createMapContext(location.state);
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

    const [creatorActivities, setCreatorActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStageNum, setSelectedStageNum] = useState(null);

    useEffect(() => {
        if (hasMapContext(location.state)) {
            const ctx = createMapContext(location.state);
            setModuleContext(ctx);
            sessionStorage.setItem('questModuleContext', JSON.stringify(ctx));
        }
    }, [location.state]);

    const loadCreatorActivities = useCallback(async () => {
        if (!hasMapContext(moduleContext)) {
            setCreatorActivities([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            let acts = [];
            if (moduleContext.moduleId || moduleContext.module) {
                acts = await aiService.fetchCreatorModuleActivities({
                    moduleId: moduleContext.moduleId,
                    moduleTitle: moduleContext.module,
                    courseId: moduleContext.courseId,
                    courseTitle: moduleContext.course
                });
            } else {
                const courseModules = await fetchCourseModules(
                    moduleContext.courseId,
                    moduleContext.course
                ).catch(() => []);
                acts = await aiService.fetchCreatorModuleActivities({
                    moduleIds: courseModules.map((module) => module.moduleId || module.id),
                    courseId: moduleContext.courseId,
                    courseTitle: moduleContext.course
                });
            }
            setCreatorActivities(Array.isArray(acts) ? acts : []);
        } catch (_) {
            setCreatorActivities([]);
        } finally {
            setLoading(false);
        }
    }, [moduleContext]);

    useEffect(() => {
        loadCreatorActivities();

        window.addEventListener('focus', loadCreatorActivities);
        let channel = null;
        try {
            if (typeof BroadcastChannel !== 'undefined') {
                channel = new BroadcastChannel('edugenai_channel');
                channel.onmessage = (event) => {
                    if (!event.data || event.data.type === 'ACTIVITY_PUBLISHED' || event.data.type === 'MODULES_UPDATED') {
                        loadCreatorActivities();
                    }
                };
            }
        } catch (_) {}

        return () => {
            window.removeEventListener('focus', loadCreatorActivities);
            if (channel) channel.close();
        };
    }, [loadCreatorActivities]);

    useEffect(() => {
        if (moduleContext?.module) {
            triggerMascotVoice(
                `Welcome to the ${moduleContext.module} Ocean Activity Map! Complete all five stages from Start Stage to Ocean Champion!`
            );
        } else if (moduleContext?.course) {
            triggerMascotVoice(
                `Welcome to the ${moduleContext.course} Activity Map! Complete all five stages to finish this course!`
            );
        } else {
            triggerMascotVoice(
                'Welcome to the 5-Stage Ocean Activity Map! Unlock every reward from Ocean Explorer to Ocean Champion!'
            );
        }
    }, [triggerMascotVoice, moduleContext?.module]);

    const completedMap = progress.completedMapActivities || {};

    const stages = useMemo(
        () =>
            buildOceanStageMap({
                creatorActivities,
                completedMap,
                moduleContext
            }),
        [creatorActivities, completedMap, moduleContext]
    );

    const hasCreatorActivities = creatorActivities.length > 0;
    const isCourseMap = Boolean(
        moduleContext &&
        !moduleContext.moduleId &&
        (moduleContext.courseId || moduleContext.course)
    );
    const playableStages = stages.filter((s) => s.hasAssignedActivity);
    const completedStagesCount = stages.filter((s) => s.status === 'completed').length;
    const earnedBadges = (progress.badges || []).filter((b) => b.earned);
    const earnedStageRewardIds = new Set(earnedBadges.map((b) => b.id));
    const earnedStageRewardsCount = stages.filter(
        (stage) => stage.rewardEarned || (!isCourseMap && earnedStageRewardIds.has(stage.rewardBadgeId))
    ).length;

    const launchActivityInPlayer = (stage, chosenActivity, isWarmupOverride = false) => {
        const questionsToPlay = isWarmupOverride
            ? stage.warmupQuestions
            : (chosenActivity?.questions || stage.warmupQuestions || []);

        if (!questionsToPlay || questionsToPlay.length === 0) return;

        const isBuiltIn = isWarmupOverride || Boolean(chosenActivity?.isBuiltInStage);
        const totalPlayableLevels = Math.max(1, playableStages.length || OCEAN_STAGES.length);
        const levelNum = stage.stageNumber;

        const activityPayload = {
            ...(moduleContext || {}),
            activityId: isBuiltIn ? null : (chosenActivity?.activityId || null),
            stageActivityKey: isBuiltIn
                ? getStageQuestKey(stage.stageNumber, moduleContext || {})
                : String(chosenActivity?.activityId),
            isBuiltInStage: isBuiltIn,
            stageNumber: stage.stageNumber,
            stageTitle: stage.title,
            stageDifficulty: stage.difficultyLabel,
            stageDescription: stage.description,
            stageReward: stage.rewardName,
            stageRewardId: stage.rewardBadgeId,
            activityTitle: isWarmupOverride
                ? `${stage.title} Warmup`
                : (chosenActivity?.title || stage.title),
            activityType: chosenActivity?.type || questionsToPlay[0]?.activityType || 'MCQ',
            difficulty: chosenActivity?.difficulty || stage.difficultyLabel.toUpperCase(),
            totalMarks: chosenActivity?.totalMarks || questionsToPlay.length,
            levelNumber: levelNum,
            totalLevels: totalPlayableLevels,
            creatorActivity: isBuiltIn ? null : (chosenActivity?.rawActivity || null),
            questions: questionsToPlay
        };

        try {
            sessionStorage.setItem('playingCreatorActivity', JSON.stringify(activityPayload));
            sessionStorage.setItem('playingLevelId', String(levelNum));
            sessionStorage.setItem('playingTotalLevels', String(totalPlayableLevels));
            sessionStorage.setItem('playingModuleQuestions', JSON.stringify(questionsToPlay));
            sessionStorage.setItem('playingModuleNodeLabel', activityPayload.activityTitle);
        } catch (_) {}

        navigate('/activity', { state: activityPayload });
    };

    const handleStageLaunch = (stage, specificActivity = null) => {
        if (stage.status === 'locked') {
            speechService.playIncorrect();
            speechService.speak(
                `${stage.title} is locked. Score 40 percent or higher on the previous stage to unlock the ${stage.rewardName} challenge!`
            );
            return;
        }

        if (stage.status === 'optional' || !stage.hasAssignedActivity) {
            launchActivityInPlayer(stage, null, true);
            return;
        }

        const targetActivity =
            specificActivity ||
            stage.activities.find((a) => !a.isCompleted) ||
            stage.activities[0];

        launchActivityInPlayer(stage, targetActivity, false);
    };

    const handleBack = () => {
        if (moduleContext?.from === 'modules' && (moduleContext?.courseId || moduleContext?.course)) {
            navigate('/modules', {
                state: {
                    course: moduleContext.course,
                    courseId: moduleContext.courseId,
                    subject: moduleContext.subject
                }
            });
        } else if (moduleContext?.module || moduleContext?.course) {
            navigate('/notes', { state: { ...moduleContext, focusActivities: true } });
        } else {
            navigate('/courses');
        }
    };

    return (
        <div className="activity-map-page">
            <div className="map-header ocean-card">
                <div className="header-content">
                    <button
                        className="back-btn"
                        onClick={handleBack}
                        aria-label="Go Back"
                    >
                        <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
                    </button>
                    <div className="map-title-block">
                        <h2>
                            {moduleContext?.module
                                ? `${moduleContext.module} Activity Map`
                                : moduleContext?.course
                                    ? `${moduleContext.course} Activity Map`
                                    : 'Ocean Learning Activity Map'}{' '}
                            <AppIcon icon="twemoji:coral" />
                        </h2>
                        <p className="map-subtitle">
                            {moduleContext?.course ? `${moduleContext.course} • ` : ''}
                            {isCourseMap
                                ? 'Course Activity Map — complete all five stages with 40%+ to finish this course!'
                                : hasCreatorActivities
                                ? '5-Stage Curriculum Progression — pass each stage with 40%+ to claim all ocean rewards!'
                                : 'Interactive 5-Stage Ocean Quest — advance from Beginner to Final Challenge to earn every crown!'}
                        </p>
                    </div>
                </div>

                <div className="map-stats-bar">
                    <div className="map-stat-pill glass-panel">
                        <AppIcon icon="twemoji:compass" />
                        <span>
                            Stages Cleared:{' '}
                            <strong>{completedStagesCount}/{playableStages.length || OCEAN_STAGES.length}</strong>
                        </span>
                    </div>
                    <div
                        className="map-stat-pill glass-panel clickable-pill"
                        onClick={() => navigate('/progress')}
                        title="View all earned batches and course completion"
                    >
                        <AppIcon icon="twemoji:trophy" />
                        <span>
                            Stage Batches: <strong>{earnedStageRewardsCount}/{OCEAN_STAGES.length}</strong>
                        </span>
                    </div>
                    {isCourseMap && completedStagesCount >= OCEAN_STAGES.length && (
                        <div className="map-stat-pill glass-panel course-done-pill">
                            <AppIcon icon="twemoji:graduation-cap" />
                            <span>
                                <strong>Course Completed!</strong>
                            </span>
                        </div>
                    )}
                </div>

                {/* 5 Stage Rewards Trophy Shelf */}
                <div className="map-rewards-shelf" aria-label="Ocean Stage Rewards Shelf">
                    {OCEAN_STAGES.map((st, idx) => {
                        const unlocked =
                            earnedStageRewardIds.has(st.rewardBadgeId) || stages[idx]?.rewardEarned;
                        return (
                            <div
                                key={st.rewardBadgeId}
                                className={`reward-shelf-item ${unlocked ? 'unlocked' : 'locked'}`}
                                title={`${st.title} Reward: ${st.rewardName} (${st.difficultyLabel})`}
                            >
                                <div className="reward-shelf-thumb" style={{ borderColor: st.accentColor }}>
                                    <img src={st.image} alt={st.rewardName} />
                                    {unlocked && (
                                        <span className="reward-shelf-check">
                                            <AppIcon icon="twemoji:check-mark-button" />
                                        </span>
                                    )}
                                </div>
                                <span className="reward-shelf-stage">Stage {st.stageNumber}</span>
                                <strong className="reward-shelf-name">{st.rewardName}</strong>
                            </div>
                        );
                    })}
                </div>

                {!loading && !hasCreatorActivities && (
                    <div className="map-mode-banner">
                        <span>
                            <AppIcon icon="twemoji:sparkles" />{' '}
                            {moduleContext?.module
                                ? `No teacher activities uploaded for "${moduleContext.module}" yet — exploring Built-in Ocean Stage Challenges!`
                                : isCourseMap
                                    ? `This course is ready with five built-in stage challenges. Score 40%+ on every stage to complete the course.`
                                : 'Exploring the 5-Stage Ocean Quest preview. Select any course module to bind teacher-uploaded activities.'}
                        </span>
                        <div className="map-mode-actions">
                            {moduleContext?.module && (
                                <button
                                    type="button"
                                    className="map-mini-btn"
                                    onClick={() => navigate('/notes', { state: { ...moduleContext } })}
                                >
                                    Module Notes
                                </button>
                            )}
                            <button
                                type="button"
                                className="map-mini-btn accent"
                                onClick={() => navigate('/courses')}
                            >
                                Choose Course
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="map-empty-state ocean-card">
                    <div className="loading-spinner" style={{ margin: '0 auto 1rem' }}></div>
                    <h3>Charting Your 5-Stage Ocean Map...</h3>
                </div>
            ) : (
                <div className="ocean-stages-journey">
                    {stages.map((stage, index) => {
                        const isEven = index % 2 === 0;
                        const isRewardUnlocked =
                            stage.rewardEarned || earnedStageRewardIds.has(stage.rewardBadgeId);
                        const isLocked = stage.status === 'locked';
                        const isFinal = stage.stageNumber === 5;
                        const primaryAct = stage.activities[0] || null;

                        const isStageOpen = selectedStageNum === stage.stageNumber;
                        const stageSaveId = `stage-${courseContextId || 'ocean'}-${stage.stageNumber}`;
                        const isStageSaved = isSaved(stageSaveId, 'Activities');
                        const handleMedallionTap = () => {
                            setSelectedStageNum((prev) =>
                                prev === stage.stageNumber ? null : stage.stageNumber
                            );
                        };

                        return (
                            <React.Fragment key={stage.stageKey}>
                                <article
                                    className={`stage-row ${isEven ? 'align-left' : 'align-right'} status-${stage.status} ${isFinal ? 'final-stage-row' : ''} ${isStageOpen ? 'is-stage-open' : ''}`}
                                    style={{ '--stage-accent': stage.accentColor, '--stage-glow': stage.glowColor }}
                                >
                                    {/* Circular Emblem Medallion */}
                                    <button
                                        type="button"
                                        className={`stage-medallion-btn ${stage.status} ${isFinal ? 'is-final' : ''}`}
                                        onClick={handleMedallionTap}
                                        aria-expanded={isStageOpen}
                                        aria-label={`${stage.title} - ${stage.rewardName}`}
                                        title={`Click to view ${stage.title}`}
                                    >
                                        <span className="stage-number-orbit">S{stage.stageNumber}</span>

                                        <div className="stage-emblem-frame">
                                            <img
                                                src={stage.image}
                                                alt={`${stage.title} - ${stage.rewardName}`}
                                                className="stage-emblem-img"
                                            />
                                            {isLocked && (
                                                <div className="stage-lock-overlay">
                                                    <AppIcon icon="twemoji:locked" />
                                                </div>
                                            )}
                                        </div>

                                        {stage.status === 'completed' && (
                                            <div className="stage-score-pill">
                                                <AppIcon icon="twemoji:check-mark-button" />
                                                <span className="stage-score-pct">
                                                    {stage.bestScore !== null ? `${stage.bestScore}%` : 'Cleared'}
                                                </span>
                                            </div>
                                        )}

                                        {stage.status === 'current' && (
                                            <span className="stage-live-tag">NEXT QUEST</span>
                                        )}
                                    </button>

                                    {/* Stage Details Card (Overlay Layer over Badge when opened) */}
                                    <div
                                        className={`stage-card glass-panel ${stage.status} ${isFinal ? 'final-stage-card' : ''}`}
                                    >
                                        <div className="stage-card-top">
                                            <div className="stage-heading-wrap">
                                                <span className="stage-depth-chip">{stage.depthLabel}</span>
                                                <h3>{stage.title}</h3>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span className={`stage-diff-pill diff-${stage.difficultyTone}`}>
                                                    {stage.difficultyLabel}
                                                </span>
                                                <button
                                                    type="button"
                                                    className={`gamified-star-btn stage-save-btn ${isStageSaved ? 'saved' : ''}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (isStageSaved) {
                                                            removeItem(stageSaveId, 'Activities');
                                                        } else {
                                                            saveItem({
                                                                id: stageSaveId,
                                                                type: 'Activities',
                                                                title: `${stage.title} (${stage.rewardName})`,
                                                                icon: stage.rewardIcon || 'twemoji:coral'
                                                            });
                                                        }
                                                    }}
                                                    title={isStageSaved ? 'Remove from Saved' : 'Save Stage'}
                                                    aria-label="Save Stage"
                                                >
                                                    <AppIcon icon="twemoji:star" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="stage-card-close-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedStageNum(null);
                                                    }}
                                                    aria-label="Close stage card"
                                                    title="Close"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        </div>

                                        <p className="stage-description">{stage.description}</p>

                                        {/* Assigned Content Creator Activities or Built-In Quest Summary */}
                                        {stage.mode === 'CREATOR' && stage.activities.length > 0 ? (
                                            <div
                                                className="stage-activities-list"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {stage.activities.map((act) => {
                                                    const meta = getQuestionTypeMeta(act.type);
                                                    const saveId = `act-${act.activityId}`;
                                                    const saved = isSaved(saveId, 'Activities');
                                                    return (
                                                        <div
                                                            key={act.activityKey}
                                                            className={`stage-activity-item ${act.isCompleted ? 'done' : ''}`}
                                                        >
                                                            <button
                                                                type="button"
                                                                className="stage-activity-launch"
                                                                disabled={isLocked}
                                                                onClick={() => handleStageLaunch(stage, act)}
                                                            >
                                                                <span className="stage-act-icon">
                                                                    <AppIcon icon={meta.icon} />
                                                                </span>
                                                                <span className="stage-act-text">
                                                                    <strong>{act.title}</strong>
                                                                    <small>
                                                                        {act.questionCount}Q • {meta.shortLabel} • {act.difficulty}
                                                                        {act.bestScore !== null ? ` • Best ${act.bestScore}%` : ''}
                                                                    </small>
                                                                </span>
                                                                {act.isCompleted && (
                                                                    <span className="stage-act-pass">
                                                                        <AppIcon icon="twemoji:check-mark-button" />
                                                                    </span>
                                                                )}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className={`gamified-star-btn stage-save-btn ${saved ? 'saved' : ''}`}
                                                                onClick={() => {
                                                                    if (saved) {
                                                                        removeItem(saveId, 'Activities');
                                                                    } else {
                                                                        saveItem({
                                                                            id: saveId,
                                                                            type: 'Activities',
                                                                            title: act.title,
                                                                            icon: meta.icon
                                                                        });
                                                                    }
                                                                }}
                                                                title={saved ? 'Remove from Saved' : 'Save Activity'}
                                                            >
                                                                <AppIcon icon="twemoji:star" />
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : stage.mode === 'BUILTIN_QUEST' && primaryAct ? (
                                            <div className="stage-quest-meta-row">
                                                <span className="stage-meta-chip">
                                                    <AppIcon icon="twemoji:memo" /> {primaryAct.questionCount} Questions
                                                </span>
                                                <span className="stage-meta-chip">
                                                    <AppIcon icon={stage.rewardIcon} /> {primaryAct.typeLabel}
                                                </span>
                                                {stage.bestScore !== null && (
                                                    <span className="stage-meta-chip highlight">
                                                        Best: {stage.bestScore}%
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="stage-quest-meta-row">
                                                <span className="stage-meta-chip muted">
                                                    <AppIcon icon="twemoji:sparkles" /> Optional Practice Warmup ({stage.warmupQuestions.length}Q Ready)
                                                </span>
                                            </div>
                                        )}

                                        {/* Footer: Stage Reward & Launch Button */}
                                        <div className="stage-card-footer">
                                            <div className={`stage-reward-pill ${isRewardUnlocked ? 'earned' : ''}`}>
                                                <span className="reward-thumb-mini">
                                                    <img src={stage.image} alt={stage.rewardName} />
                                                </span>
                                                <div className="reward-label-stack">
                                                    <span className="reward-kicker">
                                                        {isRewardUnlocked ? 'Batch Unlocked' : 'Stage Batch'}
                                                    </span>
                                                    <strong>{stage.rewardName}</strong>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                className={`stage-play-btn ${isLocked ? 'locked' : ''} ${stage.status === 'completed' ? 'replay' : ''}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleStageLaunch(stage);
                                                }}
                                            >
                                                {isLocked ? (
                                                    <>
                                                        <AppIcon icon="twemoji:locked" /> Locked
                                                    </>
                                                ) : stage.status === 'completed' ? (
                                                    <>Replay Stage</>
                                                ) : stage.status === 'optional' ? (
                                                    <>Practice Warmup</>
                                                ) : isFinal ? (
                                                    <>Start Final Challenge</>
                                                ) : (
                                                    <>Start Stage</>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </article>

                                {index < stages.length - 1 && (
                                    <div
                                        className={`stage-connector ${stage.status === 'completed' ? 'active' : ''}`}
                                        aria-hidden="true"
                                    >
                                        <svg
                                            viewBox="0 0 220 74"
                                            className={`connector-svg ${isEven ? 'left-to-right' : 'right-to-left'}`}
                                        >
                                            <path
                                                d={
                                                    isEven
                                                        ? 'M 42 4 C 42 38, 178 36, 178 70'
                                                        : 'M 178 4 C 178 38, 42 36, 42 70'
                                                }
                                                fill="none"
                                                strokeWidth="5"
                                                strokeDasharray="10 10"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <span className="connector-bubble b1"></span>
                                        <span className="connector-bubble b2"></span>
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ActivityMap;
