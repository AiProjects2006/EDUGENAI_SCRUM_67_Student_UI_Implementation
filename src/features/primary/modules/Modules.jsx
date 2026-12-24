import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { useSaved } from '../../../context/SavedContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchCourseModules, fetchAllSlideCounts } from '../../../services/CourseService';
import aiService, { getQuestionTypeMeta } from '../../../services/AIService';
import {
  OCEAN_STAGES,
  getCourseStageProgress,
  getModuleEarnedStageBadges,
  isCourseActivityMapComplete
} from '../activity-map/oceanStages';
import './Modules.css';

const Modules = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { progress } = useProgress();
  const { saveItem, removeItem, isSaved } = useSaved();
  const courseTitle = location.state?.course || 'Course Modules';
  const courseSubject = location.state?.subject || '';
  const courseId = location.state?.courseId;

  const getCourseIcon = () => {
    const s = `${courseSubject} ${courseTitle}`.toLowerCase();
    if (s.includes('math')) return 'twemoji:abacus';
    if (s.includes('environ') || s.includes('science')) return 'twemoji:deciduous-tree';
    if (s.includes('ict') || s.includes('computer')) return 'twemoji:laptop';
    return 'twemoji:books';
  };

  useEffect(() => {
    triggerMascotVoice(`Welcome to ${courseTitle}! Study your modules, try the exercises, and clear the 5-stage Activity Map!`);
  }, [triggerMascotVoice, courseTitle]);

  const [apiModules, setApiModules] = useState([]);
  const [slideCounts, setSlideCounts] = useState({});
  const [activitySummary, setActivitySummary] = useState({});

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const mods = await fetchCourseModules(courseId, courseTitle).catch(() => []);
        const safeModules = Array.isArray(mods) ? mods : [];
        const modIds = safeModules
          .map((module) => module.moduleId || module.id)
          .filter((id) => id !== null && id !== undefined);

        const [counts, summary] = await Promise.all([
          fetchAllSlideCounts(modIds).catch(() => ({})),
          aiService.fetchModuleActivitySummary(safeModules, courseId, courseTitle).catch(() => ({}))
        ]);

        if (active) {
          setApiModules(safeModules);
          setSlideCounts(counts && typeof counts === 'object' ? counts : {});
          setActivitySummary(summary && typeof summary === 'object' ? summary : {});
        }
      } catch (_) {
        if (active) {
          setApiModules([]);
          setSlideCounts({});
          setActivitySummary({});
        }
      }
    };

    load();

    window.addEventListener('focus', load);
    window.addEventListener('storage', load);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = (event) => {
          if (
            !event.data ||
            event.data.type === 'MODULES_UPDATED' ||
            event.data.type === 'SLIDES_UPDATED' ||
            event.data.type === 'ACTIVITY_PUBLISHED' ||
            event.data.type === 'STUDENT_PRACTICE_UPDATED'
          ) {
            load();
          }
        };
      }
    } catch (_) {}

    const interval = setInterval(load, 5000);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', load);
      window.removeEventListener('storage', load);
      if (channel) channel.close();
    };
  }, [courseId, courseTitle]);

  const modules = apiModules;
  const completedMap = progress.completedMapActivities || {};
  const courseModuleIds = modules.map((module) => module.moduleId || module.id);
  const courseStageOptions = {
    completedMap,
    courseId,
    courseTitle,
    moduleIds: courseModuleIds
  };
  const completedStageNumbers = getCourseStageProgress(courseStageOptions);
  const completedStageSet = new Set(completedStageNumbers);
  const courseMapComplete = isCourseActivityMapComplete(courseStageOptions);

  const completedCount = modules.filter((m) => {
    const mId = m.moduleId || m.id;
    return m.status === 'completed' || Boolean(progress.completedModules?.[String(mId)]);
  }).length;
  const totalCount = modules.length;

  return (
    <div className="modules-page">
      <div className="modules-header glass-panel">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/courses')} aria-label="Go Back">
            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <div>
            {courseSubject && <span className="modules-subject-kicker">{courseSubject}</span>}
            <h2><AppIcon icon={getCourseIcon()} /> {courseTitle}</h2>
          </div>
        </div>

        <div className="modules-header-stats">
          <span className="progress-text">
            <AppIcon icon="twemoji:books" /> {completedCount}/{totalCount} Modules Explored
          </span>
          <span className={`course-batches-pill ${courseMapComplete ? 'is-complete' : ''}`}>
            <AppIcon icon={courseMapComplete ? 'twemoji:trophy' : 'twemoji:compass'} />
            {completedStageNumbers.length}/{OCEAN_STAGES.length} Activity Map Batches
          </span>
        </div>
      </div>

      {modules.length === 0 ? (
        <div className="modules-empty-panel glass-panel">
          <AppIcon icon="twemoji:books" />
          <p>No modules found for this course yet.</p>
        </div>
      ) : (
        <div className="modules-adventure-path">
          {modules.map((module, index) => {
            const modId = module.moduleId || module.id;
            const numSlides = slideCounts[modId] || 0;
            const modActs = activitySummary[modId] || { count: 0, types: [], creatorActivities: [] };
            const isModuleCompleted =
              module.status === 'completed' || Boolean(progress.completedModules?.[String(modId)]);
            const earnedModuleBadges = getModuleEarnedStageBadges({
              moduleId: modId,
              creatorActivities: modActs.creatorActivities || [],
              completedMap,
              moduleContext: {
                moduleId: modId,
                module: module.title,
                courseId,
                course: courseTitle
              }
            });

            return (
              <div key={modId} className="module-path-item">
                <article
                  className={`module-card glass-panel ${isModuleCompleted ? 'completed' : module.status || ''}`}
                  onMouseEnter={() => triggerMascotVoice(module.title)}
                >
                  <div className="module-visual-col">
                    <span className="module-step-num">{String(index + 1).padStart(2, '0')}</span>
                    <div className="module-icon">
                      <AppIcon icon={module.image || 'twemoji:open-book'} />
                    </div>
                  </div>

                  <div className="module-content">
                    <div className="module-card-top">
                      <div className="module-meta-row">
                        <span className="module-subtitle">Module {index + 1}</span>
                        {numSlides > 0 && (
                          <span className="module-meta-pill">
                            <AppIcon icon="twemoji:books" /> {numSlides} {numSlides === 1 ? 'Slide' : 'Slides'}
                          </span>
                        )}
                        {modActs.count > 0 && (
                          <span className="module-meta-pill module-act-count-pill">
                            <AppIcon icon="twemoji:sparkles" /> {modActs.count} {modActs.count === 1 ? 'Exercise' : 'Exercises'}
                          </span>
                        )}
                        {isModuleCompleted && (
                          <span className="module-meta-pill module-done-pill">
                            <AppIcon icon="twemoji:check-mark-button" /> Studied
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`gamified-star-btn ${isSaved(`module-${modId}`, 'Modules') ? 'saved' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          const saveId = `module-${modId}`;
                          if (isSaved(saveId, 'Modules')) {
                            removeItem(saveId, 'Modules');
                          } else {
                            saveItem({
                              id: saveId,
                              type: 'Modules',
                              title: `${courseTitle} - ${module.title}`,
                              icon: module.image
                            });
                          }
                        }}
                        title={isSaved(`module-${modId}`, 'Modules') ? 'Remove from Saved' : 'Save Module'}
                        aria-label="Save Module"
                      >
                        <AppIcon icon="twemoji:star" />
                      </button>
                    </div>

                    <h3>{module.title}</h3>
                    {module.description && (
                      <p className="module-desc">{module.description}</p>
                    )}

                    {modActs.types.length > 0 && (
                      <div className="module-question-type-badges">
                        {modActs.types.map((qType) => {
                          const meta = getQuestionTypeMeta(qType);
                          return (
                            <span
                              key={qType}
                              className="module-qtype-chip"
                              style={{ borderColor: meta.color, background: `${meta.color}24` }}
                            >
                              <AppIcon icon={meta.icon} /> {meta.shortLabel}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {earnedModuleBadges.length > 0 && (
                      <div className="module-badges-row" aria-label="Completed batches in this module">
                        {earnedModuleBadges.map((stageBadge) => (
                          <span
                            key={stageBadge.badgeId}
                            className="module-badge-chip"
                            title={`Stage ${stageBadge.stageNumber}: ${stageBadge.badgeName}`}
                          >
                            <img src={stageBadge.image} alt={stageBadge.badgeName} className="module-badge-thumb" />
                            <span>{stageBadge.badgeName}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {module.status === 'locked' ? (
                      <button type="button" className="btn-secondary disabled">
                        Locked <AppIcon icon="twemoji:locked" />
                      </button>
                    ) : (
                      <div className="module-card-actions">
                        <button
                          type="button"
                          className="btn-primary module-primary-btn"
                          onClick={() => navigate('/notes', {
                            state: {
                              module: module.title,
                              moduleId: modId,
                              courseId: courseId,
                              course: courseTitle,
                              subject: courseSubject
                            }
                          })}
                        >
                          {isModuleCompleted
                            ? <><AppIcon icon="twemoji:check-mark-button" /> Review Slides</>
                            : <><AppIcon icon="twemoji:play-button" /> Start Learning</>}
                        </button>

                        {modActs.count > 0 && (
                          <button
                            type="button"
                            className="btn-secondary module-activities-jump-btn"
                            onClick={() => navigate('/notes', {
                              state: {
                                module: module.title,
                                moduleId: modId,
                                courseId: courseId,
                                course: courseTitle,
                                subject: courseSubject,
                                focusActivities: true
                              }
                            })}
                          >
                            <AppIcon icon="twemoji:video-game" /> Practice ({modActs.count})
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
                {index < modules.length - 1 && <div className="path-connector" aria-hidden="true"></div>}
              </div>
            );
          })}
        </div>
      )}

      {/* Single Course-Level 5-Stage Activity Map Launcher Under All Modules */}
      <section className={`course-map-launcher glass-panel ${courseMapComplete ? 'is-complete' : ''}`}>
        <div className="course-map-launcher-top">
          <div className="course-map-launcher-icon" aria-hidden="true">
            <AppIcon icon={courseMapComplete ? 'twemoji:trophy' : 'twemoji:world-map'} />
          </div>
          <div className="course-map-launcher-content">
            <span className="course-map-launcher-kicker">COURSE COMPLETION ACTIVITY MAP</span>
            <h3>
              {courseMapComplete
                ? `${courseTitle} Completed!`
                : 'Complete All 5 Stages to Finish This Course'}
            </h3>
            <p>
              After completing your module slides and practice exercises, clear all 5 Activity Map
              stages (40%+) to unlock every batch and complete the course.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary course-map-launcher-btn"
            onClick={() => navigate('/activity-map', {
              state: {
                course: courseTitle,
                courseId,
                subject: courseSubject,
                from: 'modules'
              }
            })}
          >
            <AppIcon icon="twemoji:world-map" />
            {courseMapComplete ? 'View Completed Map' : 'Explore Quest Map'}
          </button>
        </div>

        <div className="course-map-stages-preview" aria-label="Course 5 Stage Batches">
          {OCEAN_STAGES.map((stage) => {
            const done = completedStageSet.has(stage.stageNumber);
            return (
              <div
                key={stage.stageKey}
                className={`course-stage-mini ${done ? 'is-earned' : 'is-pending'}`}
                title={`Stage ${stage.stageNumber}: ${stage.rewardName}`}
              >
                <div className="course-stage-thumb-wrap">
                  <img src={stage.image} alt={stage.rewardName} />
                  {done && (
                    <span className="course-stage-check">
                      <AppIcon icon="twemoji:check-mark-button" />
                    </span>
                  )}
                </div>
                <small>Stage {stage.stageNumber}</small>
                <strong>{stage.rewardName}</strong>
              </div>
            );
          })}
        </div>

        <div className="course-map-progress-row">
          <span>{completedStageNumbers.length}/{OCEAN_STAGES.length} Stages &amp; Batches Cleared</span>
          <div className="course-map-progress-track" aria-hidden="true">
            <span style={{ width: `${(completedStageNumbers.length / OCEAN_STAGES.length) * 100}%` }} />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Modules;
