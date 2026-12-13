import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { useSaved } from '../../../context/SavedContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchCourseModules, fetchAllSlideCounts } from '../../../services/CourseService';
<<<<<<< Updated upstream
=======
import aiService from '../../../services/AIService';
import { getCourseStageProgress, isCourseActivityMapComplete } from '../activity-map/oceanStages';
>>>>>>> Stashed changes
import './Modules.css';

const Modules = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { progress } = useProgress();
  const { saveItem, removeItem, isSaved } = useSaved();
  const courseTitle = location.state?.course || 'Geometry Basics';
  const courseId = location.state?.courseId;

  useEffect(() => {
    triggerMascotVoice(`Welcome to ${courseTitle}! Let's start learning our modules.`);
  }, [triggerMascotVoice, courseTitle]);

  const [apiModules, setApiModules] = useState([]);
  const [slideCounts, setSlideCounts] = useState({});

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [mods, counts] = await Promise.all([
          fetchCourseModules(courseId).catch(() => []),
          fetchAllSlideCounts().catch(() => ({}))
        ]);

        if (active) {
          setApiModules(Array.isArray(mods) ? mods : []);
          setSlideCounts(counts && typeof counts === 'object' ? counts : {});
        }
      } catch (err) {
        if (active) {
          setApiModules([]);
          setSlideCounts({});
        }
      }
    };

    load();

    // Auto-sync on window focus and storage events
    window.addEventListener('focus', load);
    window.addEventListener('storage', load);

    // Cross-origin BroadcastChannel listener
    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
<<<<<<< Updated upstream
        channel.onmessage = () => {
          load();
=======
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
>>>>>>> Stashed changes
        };
      }
    } catch (_) {}

    // Polling interval to catch real-time additions/updates - reduced to 3s for faster updates
    const interval = setInterval(load, 3000);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', load);
      window.removeEventListener('storage', load);
      if (channel) channel.close();
    };
  }, [courseId]);

  const modules = apiModules;
<<<<<<< Updated upstream
  const completedCount = modules.filter(m => m.status === 'completed').length;
=======
  const completedMap = progress.completedMapActivities || {};
  const courseModuleIds = modules.map((module) => module.moduleId || module.id);
  const courseStageOptions = {
    completedMap,
    courseId,
    courseTitle,
    moduleIds: courseModuleIds
  };
  const courseStageProgress = getCourseStageProgress(courseStageOptions);
  const courseMapComplete = isCourseActivityMapComplete(courseStageOptions);

  const completedCount = modules.filter((m) => {
    const mId = m.moduleId || m.id;
    return (
      m.status === 'completed' ||
      Boolean(progress.completedModules?.[String(mId)])
    );
  }).length;
>>>>>>> Stashed changes
  const totalCount = modules.length;

  return (
    <div className="modules-page">
      <div className="modules-header glass-panel">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/courses')} aria-label="Go Back">
            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <h2><AppIcon icon="twemoji:triangular-ruler" /> {courseTitle}</h2>
        </div>
        <p className="progress-text"><AppIcon icon="twemoji:compass" /> Progress: {completedCount}/{totalCount} Modules Completed</p>
      </div>

      {modules.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
          <p style={{ fontSize: '16px' }}>No modules found for this course.</p>
        </div>
      ) : (
        <div className="modules-adventure-path">
          {modules.map((module, index) => {
<<<<<<< Updated upstream
          const modId = module.moduleId || module.id;
          const numSlides = slideCounts[modId] || (modId === 1 ? 3 : 0);
=======
            const modId = module.moduleId || module.id;
            const numSlides = slideCounts[modId] || 0;
            const modActs = activitySummary[modId] || { count: 0, types: [], creatorActivities: [] };
>>>>>>> Stashed changes

          return (
            <div key={modId} className="module-path-item">
              <div className={`module-card glass-panel ${module.status}`} onMouseEnter={() => triggerMascotVoice(module.title)}>
                <div className="module-icon"><AppIcon icon={module.image} /></div>
                <div className="module-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <p className="module-subtitle">Module {index + 1}</p>
                      {numSlides > 0 && (
                        <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.4)', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                          <AppIcon icon="twemoji:books" /> {numSlides} {numSlides === 1 ? 'Slide' : 'Slides'}
                        </span>
                      )}
                    </div>
<<<<<<< Updated upstream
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
=======

                    <h3>{module.title}</h3>
                    {module.description && (
                      <p style={{ fontSize: '12px', opacity: 0.85, margin: '4px 0 10px' }}>{module.description}</p>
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
                            <AppIcon icon="twemoji:video-game" /> Practice ({modActs.count})
                          </button>
                        )}
                      </div>
                    )}
>>>>>>> Stashed changes
                  </div>
                  <h3>{module.title}</h3>
                  {module.description && (
                    <p style={{ fontSize: '12px', opacity: 0.85, margin: '4px 0 10px' }}>{module.description}</p>
                  )}
                  
                  {module.status === 'locked' ? (
                     <button className="btn-secondary disabled">Locked <AppIcon icon="twemoji:locked" /></button>
                  ) : (
                    <button
                      className="btn-primary"
                      onClick={() => navigate('/notes', {
                        state: {
                          module: module.title,
                          moduleId: modId,
                          courseId: courseId,
                          course: courseTitle
                        }
                      })}
                    >
                      {module.status === 'completed' ? <><AppIcon icon="twemoji:check-mark-button" /> Review Slides</> : <><AppIcon icon="twemoji:play-button" /> Start Learning</>}
                    </button>
                  )}
                </div>
              </div>
<<<<<<< Updated upstream
              {index < modules.length - 1 && <div className="path-connector"></div>}
            </div>
          );
        })}
       </div>
     )}
   </div>
 );
=======
            );
          })}
        </div>
      )}

      <section className={`course-map-launcher glass-panel ${courseMapComplete ? 'is-complete' : ''}`}>
        <div className="course-map-launcher-icon" aria-hidden="true">
          <AppIcon icon={courseMapComplete ? 'twemoji:check-mark-button' : 'twemoji:world-map'} />
        </div>
        <div className="course-map-launcher-content">
          <span className="course-map-launcher-kicker">COURSE COMPLETION PATH</span>
          <h3>{courseMapComplete ? 'Course completed!' : 'Complete this course through the Activity Map'}</h3>
          <p>
            Every course has its own five-stage map. Score 40% or higher on each stage
            to unlock all five batches and finish this course.
          </p>
          <div className="course-map-progress-row">
            <span>{courseStageProgress.length}/5 stages complete</span>
            <div className="course-map-progress-track" aria-hidden="true">
              <span style={{ width: `${(courseStageProgress.length / 5) * 100}%` }} />
            </div>
          </div>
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
          {courseMapComplete ? 'Review Activity Map' : 'Open Activity Map'}
          <AppIcon icon="twemoji:arrow-right" />
        </button>
      </section>
    </div>
  );
>>>>>>> Stashed changes
};

export default Modules;
