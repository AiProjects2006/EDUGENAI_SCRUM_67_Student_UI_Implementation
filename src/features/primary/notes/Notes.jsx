import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { useSaved } from '../../../context/SavedContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchModuleSlides } from '../../../services/CourseService';
import aiService, { getQuestionTypeMeta, normalizeActivityEnum } from '../../../services/AIService';
import './Notes.css';

const getModuleCurriculumSlides = (courseTitle = 'General Studies', moduleTitle = 'Lesson Overview') => [
  {
    icon: 'twemoji:open-book',
    title: `Introduction to ${moduleTitle}`,
    content: `In this lesson of ${courseTitle}, you will explore the essential foundations and key ideas of ${moduleTitle}. Study each slide carefully to prepare for your activities.`,
    fact: `Bubbles says: Understanding ${moduleTitle} helps you master ${courseTitle}!`,
    audio: `Introduction to ${moduleTitle} in ${courseTitle}. Study each slide carefully to prepare for your activities.`
  },
  {
    icon: 'twemoji:light-bulb',
    title: `Key Concepts of ${moduleTitle}`,
    content: `Core concepts of ${moduleTitle} connect directly to practical real-world applications. Pay close attention to vocabulary, processes, and relationships between elements.`,
    fact: 'Did you know? Active learning and self-testing boost concept retention by over 80%!',
    audio: `Key Concepts of ${moduleTitle}. Core concepts connect directly to real-world applications.`
  },
  {
    icon: 'twemoji:star',
    title: `Summary & Activity Challenge`,
    content: `You have completed the overview of ${moduleTitle}! Review the points above, then test your knowledge with interactive AI activities across different question types.`,
    fact: 'Bubbles says: Complete all 15 question types to earn special badges and ocean gems!',
    audio: `Summary and Activity Challenge. You are now ready to test your knowledge with interactive AI activities!`
  }
];

const QUICK_QUESTION_TYPES = [
  { label: 'Multiple Choice Questions (MCQ)', enum: 'MCQ' },
  { label: 'True/False', enum: 'TRUE_FALSE' },
  { label: 'Fill in the Blanks', enum: 'FILL_BLANK' },
  { label: 'Match the Following', enum: 'MATCHING' },
  { label: 'Sorting', enum: 'SORTING' },
  { label: 'Drag and Drop', enum: 'DRAG_DROP' },
  { label: 'Hotspot Activity', enum: 'HOTSPOT' },
  { label: 'Application-Based Questions', enum: 'APPLICATION_BASED' },
  { label: 'Problem Solving Exercise', enum: 'PROBLEM_SOLVING' },
  { label: 'Structured Essay', enum: 'ESSAY' }
];

const Notes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { incrementModules } = useProgress();
  const { saveItem, removeItem, isSaved } = useSaved();

  const {
    module: moduleTitle = 'Module Overview',
    moduleId,
    course: courseTitle = 'Course',
    courseId,
    subject: courseSubject = '',
    focusActivities = false
  } = location.state || {};

  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isReading, setIsReading] = useState(false);
  const [loading, setLoading] = useState(true);

  const [moduleActivities, setModuleActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');

  const isLoadingSlidesRef = useRef(false);
  const activitiesSectionRef = useRef(null);

  const noteId = moduleId ? `note-${moduleId}` : 101;

  // Load ALL generated & published activities of different question types for this Course & Module
  useEffect(() => {
    let active = true;

    const loadModuleActivities = async () => {
      try {
        const list = await aiService.fetchModuleActivities({
          moduleId,
          moduleTitle,
          courseId,
          courseTitle
        });
        if (active) {
          setModuleActivities(Array.isArray(list) ? list : []);
        }
      } catch (_) {
        if (active) setModuleActivities([]);
      } finally {
        if (active) setLoadingActivities(false);
      }
    };

    loadModuleActivities();
    window.addEventListener('focus', loadModuleActivities);
    window.addEventListener('storage', loadModuleActivities);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = (event) => {
          if (!event.data || event.data.type === 'ACTIVITY_PUBLISHED' || event.data.type === 'MODULES_UPDATED') {
            loadModuleActivities();
          }
        };
      }
    } catch (_) {}

    return () => {
      active = false;
      window.removeEventListener('focus', loadModuleActivities);
      window.removeEventListener('storage', loadModuleActivities);
      if (channel) channel.close();
    };
  }, [moduleId, moduleTitle, courseId, courseTitle]);

  useEffect(() => {
    if (focusActivities && !loadingActivities && activitiesSectionRef.current) {
      activitiesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusActivities, loadingActivities]);

  useEffect(() => {
    let active = true;

    const loadSlides = async () => {
      if (isLoadingSlidesRef.current) return;
      isLoadingSlidesRef.current = true;
      try {
        let loaded = [];
        if (moduleId || moduleTitle) {
          loaded = await fetchModuleSlides(moduleId, moduleTitle, courseId, courseTitle);
        }

        if (active) {
          if (Array.isArray(loaded) && loaded.length > 0) {
            setSlides(loaded);
          } else {
            setSlides(getModuleCurriculumSlides(courseTitle, moduleTitle));
          }
        }
      } catch (err) {
        if (active && (!slides || slides.length === 0)) {
          setSlides(getModuleCurriculumSlides(courseTitle, moduleTitle));
        }
      } finally {
        isLoadingSlidesRef.current = false;
        if (active) setLoading(false);
      }
    };

    loadSlides();

    window.addEventListener('focus', loadSlides);
    window.addEventListener('storage', loadSlides);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = (event) => {
          if (!event.data || event.data.type === 'SLIDES_UPDATED' || event.data.type === 'MODULES_UPDATED') {
            loadSlides();
          }
        };
      }
    } catch (_) {}

    const interval = setInterval(loadSlides, 8000);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', loadSlides);
      window.removeEventListener('storage', loadSlides);
      if (channel) channel.close();
    };
  }, [moduleId, moduleTitle, courseId, courseTitle]);

  useEffect(() => {
    if (slides.length > 0 && currentSlide >= slides.length) {
      setCurrentSlide(slides.length - 1);
    }
  }, [slides, currentSlide]);

  useEffect(() => {
    if (slides.length > 0 && slides[currentSlide]) {
      triggerMascotVoice(`Viewing slide ${currentSlide + 1}: ${slides[currentSlide].title}`);
    } else {
      triggerMascotVoice(`Let's read our notes on ${moduleTitle}!`);
    }
  }, [triggerMascotVoice, currentSlide, slides, moduleTitle]);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) setCurrentSlide(currentSlide + 1);
  };

  const handlePrev = () => {
    if (currentSlide > 0) setCurrentSlide(currentSlide - 1);
  };

  const handleReadAloud = () => {
    if (!slides[currentSlide]) return;
    setIsReading(true);
    const textToRead =
      slides[currentSlide].audio ||
      `${slides[currentSlide].title}. ${slides[currentSlide].content} ${slides[currentSlide].fact ? 'Bubbles says: ' + slides[currentSlide].fact : ''}`;

    triggerMascotVoice(textToRead);
    setTimeout(() => setIsReading(false), 5000);
  };

  const handleDownload = () => {
    window.print();
  };

  const handleBookmark = () => {
    if (isSaved(noteId, 'Notes')) {
      removeItem(noteId, 'Notes');
    } else {
      saveItem({
        id: noteId,
        type: 'Notes',
        title: `${courseTitle} - ${moduleTitle}`,
        icon: slides[currentSlide]?.icon || 'twemoji:books'
      });
    }
  };

  const handlePlayActivity = (act) => {
    incrementModules();
    const meta = getQuestionTypeMeta(act.activityType);
    navigate('/generate-activity-activity', {
      state: {
        type: act.typeLabel || meta.label,
        diff: act.difficulty || 'MEDIUM',
        count: act.questions?.length || 5,
        module: moduleTitle,
        course: courseTitle,
        subject: courseSubject,
        moduleId,
        courseId,
        generatedActivity: act,
        generatedQuestions: act.questions
      }
    });
  };

  const handlePlayMixedQuest = () => {
    const mixedQuestions = [];
    moduleActivities.forEach((act) => {
      if (Array.isArray(act.questions)) {
        act.questions.slice(0, 2).forEach((q, idx) => {
          mixedQuestions.push({
            ...q,
            id: `${act.id || act.activityType}-${idx}-${mixedQuestions.length}`
          });
        });
      }
    });
    if (mixedQuestions.length === 0) return;

    incrementModules();
    navigate('/generate-activity-activity', {
      state: {
        type: `Mixed Question Types (${distinctTypes.length} Types)`,
        diff: 'MIXED',
        count: mixedQuestions.length,
        module: moduleTitle,
        course: courseTitle,
        subject: courseSubject,
        moduleId,
        courseId,
        generatedQuestions: mixedQuestions
      }
    });
  };

  const handleOpenGenerator = (preselectType = '') => {
    incrementModules();
    navigate('/generate-activity', {
      state: {
        module: moduleTitle,
        course: courseTitle,
        subject: courseSubject,
        moduleId,
        courseId,
        preselectType
      }
    });
  };

  // Distinct question types generated in this Course & Module
  const distinctTypes = Array.from(
    new Set(moduleActivities.map((a) => normalizeActivityEnum(a.activityType)))
  );

  const filteredActivities =
    selectedTypeFilter === 'ALL'
      ? moduleActivities
      : moduleActivities.filter(
          (a) => normalizeActivityEnum(a.activityType) === selectedTypeFilter
        );

  const activeSlide = slides[currentSlide] || slides[0] || {};

  return (
    <div className="notes-page">
      <div className="notes-header glass-panel">
        <div className="header-content">
          <button
            className="back-btn"
            onClick={() => navigate('/modules', { state: { course: courseTitle, courseId, subject: courseSubject } })}
            aria-label="Go Back"
          >
            <svg className="back-icon" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {courseTitle}
              </div>
              <h2 style={{ margin: 0 }}>{moduleTitle}</h2>
            </div>
            <button
              className={`gamified-star-btn ${isSaved(noteId, 'Notes') ? 'saved' : ''}`}
              onClick={handleBookmark}
              title="Save Notes"
            >
              <AppIcon icon="twemoji:star" />
            </button>
          </div>

          <div className="notes-actions" style={{ position: 'absolute', right: 0 }}>
            <button
              className={`action-btn voice-reading ${isReading ? 'reading' : ''}`}
              onClick={handleReadAloud}
              disabled={slides.length === 0}
            >
              {isReading ? (
                <><AppIcon icon="twemoji:speaker-high-volume" /> Reading...</>
              ) : (
                <><AppIcon icon="twemoji:speaker-high-volume" /> Read Aloud</>
              )}
            </button>
            <button className="action-btn" onClick={handleDownload} disabled={slides.length === 0}>
              <AppIcon icon="twemoji:down-arrow" /> Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Print View for All Slides */}
      <div className="print-all-slides">
        {slides.map((slide, index) => (
          <div key={index} className="print-slide">
            <div className="print-slide-header">
              {courseTitle} - {moduleTitle} - Slide {index + 1} of {slides.length}
            </div>
            <div className="slide-image">
              <AppIcon icon={slide.icon || 'twemoji:blue-book'} />
            </div>
            <h3>{slide.title}</h3>
            <p>{slide.content}</p>
            {slide.fact && (
              <div className="fun-fact">
                <span className="mascot-icon"><AppIcon icon="twemoji:octopus" /></span>
                <p><strong>Bubbles says:</strong> {slide.fact}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Main Slide Interactive Viewer */}
      <div className="notes-content glass-panel">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <AppIcon icon="twemoji:compass" />
            <p>Loading module slides...</p>
          </div>
        ) : (
          <>
            <div className="slide-viewer">
              <div className="slide-image">
                <AppIcon icon={activeSlide.icon || 'twemoji:books'} />
              </div>
              <h3>{activeSlide.title}</h3>
              <p>{activeSlide.content}</p>

              {activeSlide.fact && (
                <div className="fun-fact">
                  <span className="mascot-icon"><AppIcon icon="twemoji:octopus" /></span>
                  <p><strong>Bubbles says:</strong> {activeSlide.fact}</p>
                </div>
              )}

              {activeSlide.file && (
                <div style={{ marginTop: '1.5rem' }}>
                  <a
                    href={activeSlide.file.url}
                    download={activeSlide.file.name}
                    target="_blank"
                    rel="noreferrer"
                    className="attached-resource-chip"
                  >
                    <AppIcon icon="twemoji:paperclip" />
                    <span>Download Slide Material: {activeSlide.file.name}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="slide-navigation">
              <button
                className="btn-secondary"
                onClick={handlePrev}
                style={{ visibility: currentSlide === 0 ? 'hidden' : 'visible' }}
              >
                Previous Slide
              </button>
              <span>Slide {currentSlide + 1} of {slides.length}</span>
              <button
                className="btn-secondary"
                onClick={handleNext}
                style={{ visibility: currentSlide === slides.length - 1 ? 'hidden' : 'visible' }}
              >
                Next Slide
              </button>
            </div>
          </>
        )}
      </div>

      {/* Generated Question Types Section inside this Course & Module */}
      <section
        id="module-activities-section"
        ref={activitiesSectionRef}
        className="module-activities-section glass-panel"
      >
        <div className="module-activities-header">
          <div>
            <span className="module-activities-eyebrow">
              {courseTitle} • {moduleTitle}
            </span>
            <h3>
              <AppIcon icon="twemoji:sparkles" /> Generated Question Types & Module Activities
            </h3>
          </div>

          <div className="module-activities-header-btns">
            {distinctTypes.length > 1 && (
              <button className="btn-secondary" onClick={handlePlayMixedQuest}>
                <AppIcon icon="twemoji:rainbow" /> Play Mixed Quest ({distinctTypes.length} Types)
              </button>
            )}
            <button className="btn-primary" onClick={() => handleOpenGenerator('')}>
              <AppIcon icon="twemoji:rocket" /> Generate New Question Type
            </button>
          </div>
        </div>

        {loadingActivities ? (
          <div className="module-activities-empty">
            <p>Loading generated activities for {moduleTitle}...</p>
          </div>
        ) : moduleActivities.length > 0 ? (
          <>
            {/* Filter Pills by Generated Question Type */}
            <div className="qtype-filter-bar">
              <button
                type="button"
                className={`qtype-filter-pill ${selectedTypeFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedTypeFilter('ALL')}
              >
                All Question Types ({moduleActivities.length})
              </button>
              {distinctTypes.map((tEnum) => {
                const meta = getQuestionTypeMeta(tEnum);
                const countForType = moduleActivities.filter(
                  (a) => normalizeActivityEnum(a.activityType) === tEnum
                ).length;
                return (
                  <button
                    key={tEnum}
                    type="button"
                    className={`qtype-filter-pill ${selectedTypeFilter === tEnum ? 'active' : ''}`}
                    style={
                      selectedTypeFilter === tEnum
                        ? { borderColor: meta.color, background: `${meta.color}44` }
                        : undefined
                    }
                    onClick={() => setSelectedTypeFilter(tEnum)}
                  >
                    <AppIcon icon={meta.icon} /> {meta.shortLabel} ({countForType})
                  </button>
                );
              })}
            </div> 

            {/* Cards for Each Generated Activity in This Module */}
            <div className="module-activities-grid">
              {filteredActivities.map((act, idx) => {
                const meta = getQuestionTypeMeta(act.activityType);
                const qCount = act.questions?.length || 0;
                const sampleQ = act.questions?.[0]?.question || '';

                return (
                  <div key={`${act.id}-${idx}`} className="module-activity-card glass-panel">
                    <div className="module-activity-card-top">
                      <span
                        className="module-activity-type-badge"
                        style={{ borderColor: meta.color, background: `${meta.color}2e` }}
                      >
                        <AppIcon icon={meta.icon} /> {meta.label}
                      </span>
                      <span className={`module-diff-badge diff-${String(act.difficulty || 'MEDIUM').toLowerCase()}`}>
                        {act.difficulty || 'MEDIUM'}
                      </span>
                    </div>

                    <h4 className="module-activity-title">
                      {act.title || `${moduleTitle} — ${meta.shortLabel}`}
                    </h4>

                    {sampleQ && (
                      <p className="module-activity-preview">
                        "{sampleQ.length > 95 ? `${sampleQ.slice(0, 95)}...` : sampleQ}"
                      </p>
                    )}

                    <div className="module-activity-card-footer">
                      <span className="module-qcount-label">
                        <AppIcon icon="twemoji:memo" /> {qCount} {qCount === 1 ? 'Question' : 'Questions'}
                      </span>
                      <button
                        type="button"
                        className="btn-primary module-play-btn"
                        onClick={() => handlePlayActivity(act)}
                      >
                        Play <AppIcon icon="twemoji:play-button" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="module-activities-empty">
            <p>
              No activities generated yet for <strong>{moduleTitle}</strong>. Choose a question type below to generate Multi-Agent AI questions directly inside this Course & Module!
            </p>
            <div className="quick-qtype-launchers">
              {QUICK_QUESTION_TYPES.map((qt) => {
                const meta = getQuestionTypeMeta(qt.enum);
                return (
                  <button
                    key={qt.enum}
                    type="button"
                    className="quick-qtype-btn"
                    style={{ borderColor: meta.color }}
                    onClick={() => handleOpenGenerator(qt.label)}
                  >
                    <AppIcon icon={meta.icon} /> {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="notes-footer" style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          className="btn-primary huge-btn"
          onClick={() => handleOpenGenerator('')}
        >
          {moduleActivities.length > 0 ? 'Generate More Question Types' : 'Generate AI Activity'} <AppIcon icon="twemoji:rocket" />
        </button>
        <button
          className="btn-secondary huge-btn"
          onClick={() =>
            navigate('/activity-map', {
              state: {
                module: moduleTitle,
                moduleId,
                course: courseTitle,
                courseId,
                subject: courseSubject
              }
            })
          }
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          Explore Module Quest Map <AppIcon icon="twemoji:world-map" />
        </button>
      </div>
    </div>
  );
};

export default Notes;
