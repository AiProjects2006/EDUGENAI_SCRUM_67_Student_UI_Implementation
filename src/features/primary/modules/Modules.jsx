import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useSaved } from '../../../context/SavedContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchCourseModules, fetchAllSlideCounts } from '../../../services/CourseService';
import aiService, { getQuestionTypeMeta } from '../../../services/AIService';
import './Modules.css';

const Modules = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { saveItem, removeItem, isSaved } = useSaved();
  const courseTitle = location.state?.course || 'Course Modules';
  const courseId = location.state?.courseId;
  const courseSubject = location.state?.subject || '';

  const getCourseIcon = () => {
    const s = (courseSubject + ' ' + courseTitle).toLowerCase();
    if (s.includes('math')) return 'twemoji:abacus';
    if (s.includes('environ') || s.includes('science')) return 'twemoji:deciduous-tree';
    if (s.includes('ict') || s.includes('computer')) return 'twemoji:laptop';
    return 'twemoji:books';
  };

  useEffect(() => {
    triggerMascotVoice(`Welcome to ${courseTitle}! Let's start learning our modules.`);
  }, [triggerMascotVoice, courseTitle]);

  const [apiModules, setApiModules] = useState([]);
  const [slideCounts, setSlideCounts] = useState({});
  const [activitySummary, setActivitySummary] = useState({});
  const isLoadingRef = useRef(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (isLoadingRef.current) return;
      isLoadingRef.current = true;
      try {
        const mods = await fetchCourseModules(courseId, courseTitle).catch(() => []);
        const safeMods = Array.isArray(mods) ? mods : [];
        const modIds = safeMods.map((m) => m.moduleId || m.id);
        const [counts, actSummary] = await Promise.all([
          fetchAllSlideCounts(modIds).catch(() => ({})),
          aiService.fetchModuleActivitySummary(safeMods, courseId, courseTitle).catch(() => ({}))
        ]);

        if (active) {
          setApiModules(safeMods);
          setSlideCounts(counts && typeof counts === 'object' ? counts : {});
          setActivitySummary(actSummary && typeof actSummary === 'object' ? actSummary : {});
        }
      } catch (err) {
        if (active) {
          setApiModules([]);
          setSlideCounts({});
          setActivitySummary({});
        }
      } finally {
        isLoadingRef.current = false;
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
            event.data.type === 'ACTIVITY_PUBLISHED'
          ) {
            load();
          }
        };
      }
    } catch (_) {}

    const interval = setInterval(load, 8000);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', load);
      window.removeEventListener('storage', load);
      if (channel) channel.close();
    };
  }, [courseId, courseTitle]);

  const modules = apiModules;
  const completedCount = modules.filter((m) => m.status === 'completed').length;
  const totalCount = modules.length;

  return (
    <div className="modules-page">
      <div className="modules-header glass-panel">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/courses')} aria-label="Go Back">
            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <h2><AppIcon icon={getCourseIcon()} /> {courseTitle}</h2>
        </div>
        <p className="progress-text"><AppIcon icon="twemoji:star" /> Progress: {completedCount}/{totalCount} Modules Completed</p>
      </div>

      {modules.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
          <p style={{ fontSize: '16px' }}>No modules found for this course.</p>
        </div>
      ) : (
        <div className="modules-adventure-path">
          {modules.map((module, index) => {
            const modId = module.moduleId || module.id;
            const numSlides = slideCounts[modId] || 0;
            const modActs = activitySummary[modId] || { count: 0, types: [] };

            return (
              <div key={modId} className="module-path-item">
                <div className={`module-card glass-panel ${module.status}`} onMouseEnter={() => triggerMascotVoice(module.title)}>
                  <div className="module-icon"><AppIcon icon={module.image} /></div>
                  <div className="module-content">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <p className="module-subtitle">Module {index + 1}</p>
                        {numSlides > 0 && (
                          <span className="module-meta-pill">
                            <AppIcon icon="twemoji:books" /> {numSlides} {numSlides === 1 ? 'Slide' : 'Slides'}
                          </span>
                        )}
                        {modActs.count > 0 && (
                          <span className="module-meta-pill module-act-count-pill">
                            <AppIcon icon="twemoji:sparkles" /> {modActs.count} {modActs.count === 1 ? 'Activity' : 'Activities'}
                          </span>
                        )}
                      </div>
                      <button
                        className={`gamified-star-btn ${isSaved(`module-${modId}`, 'Modules') ? 'saved' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          const saveId = `module-${modId}`;
                          if (isSaved(saveId, 'Modules')) {
                            removeItem(saveId, 'Modules');
                          } else {
                            saveItem({ id: saveId, type: 'Modules', title: module.title, icon: module.image });
                          }
                        }}
                        title="Save Module"
                      >
                        <AppIcon icon="twemoji:star" />
                      </button>
                    </div>

                    <h3>{module.title}</h3>
                    {module.description && (
                      <p style={{ fontSize: '12px', opacity: 0.85, margin: '4px 0 10px' }}>{module.description}</p>
                    )}

                    {/* Show Generated Question Types inside the Course's Module Card */}
                    {modActs.types.length > 0 && (
                      <div className="module-question-type-badges">
                        {modActs.types.map((qType) => {
                          const meta = getQuestionTypeMeta(qType);
                          return (
                            <span
                              key={qType}
                              className="module-qtype-chip"
                              style={{ borderColor: meta.color, background: `${meta.color}28` }}
                            >
                              <AppIcon icon={meta.icon} /> {meta.shortLabel}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {module.status === 'locked' ? (
                      <button className="btn-secondary disabled">Locked <AppIcon icon="twemoji:locked" /></button>
                    ) : (
                      <div className="module-card-actions">
                        <button
                          className="btn-primary"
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
                          {module.status === 'completed'
                            ? <><AppIcon icon="twemoji:check-mark-button" /> Review Slides</>
                            : <><AppIcon icon="twemoji:play-button" /> Start Learning</>}
                        </button>

                        {modActs.count > 0 && (
                          <button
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
                            <AppIcon icon="twemoji:video-game" /> Question Types ({modActs.count})
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {index < modules.length - 1 && <div className="path-connector"></div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Modules;
