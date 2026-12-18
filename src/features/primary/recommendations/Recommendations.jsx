import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { useUser } from '../../../context/UserContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { resolveStudentUserId } from '../../../services/EnrollmentService';
import {
  fetchPersonalizedRecommendations,
  recordRecommendationFeedback
} from '../../../services/RecommendationService';
import './Recommendations.css';

const ACTION_LABEL_MAP = {
  ENROLL: 'Explore',
  RESUME: 'Continue',
  PLAY_MAP: 'Start Quest',
  RETRY_MAP: 'Try Again',
  GENERATE_PRACTICE: 'Practice',
  REVIEW_NOTES: 'Read Notes',
  EARN_BADGE: 'Play Now'
};

const TIER_META = {
  STARTER: { label: 'Starter', icon: 'twemoji:seedling' },
  DEVELOPING: { label: 'Explorer', icon: 'twemoji:compass' },
  PROFICIENT: { label: 'Navigator', icon: 'twemoji:star' },
  ADVANCED: { label: 'Champion', icon: 'twemoji:trophy' }
};

const SUBJECT_THEMES = {
  math: { tone: 'coral', icon: 'twemoji:abacus' },
  mathematics: { tone: 'coral', icon: 'twemoji:abacus' },
  science: { tone: 'mint', icon: 'twemoji:deciduous-tree' },
  'environmental studies': { tone: 'mint', icon: 'twemoji:deciduous-tree' },
  english: { tone: 'gold', icon: 'twemoji:open-book' },
  ict: { tone: 'sky', icon: 'twemoji:desktop-computer' }
};

const FALLBACK_TONES = ['sky', 'coral', 'mint', 'gold', 'lavender'];

const asList = (value) => (Array.isArray(value) ? value : []);

const getSubjectTheme = (subject = '', fallbackIndex = 0) => {
  const key = String(subject || '').trim().toLowerCase();
  if (SUBJECT_THEMES[key]) return SUBJECT_THEMES[key];
  return {
    tone: FALLBACK_TONES[fallbackIndex % FALLBACK_TONES.length],
    icon: 'twemoji:sparkles'
  };
};

const getItemCategoryBucket = (item) => {
  if (!item) return 'tips';
  if (item.itemType === 'COURSE') return 'courses';
  if (['ACTIVITY', 'AI_PRACTICE'].includes(item.itemType)) return 'activities';
  return 'tips';
};

const RecommendationCard = ({
  item,
  index,
  isHelpful,
  onHelpful,
  onOpen,
  onDismiss
}) => {
  const actionLabel = ACTION_LABEL_MAP[item.actionType] || 'Open';
  const subject = item.subject || 'General';
  const theme = getSubjectTheme(subject, index);
  const bucket = getItemCategoryBucket(item);
  const isTopPick = Number(item.rank) === 1;
  const shortText =
    item.reason ||
    item.description ||
    item.moduleTitle ||
    item.courseTitle ||
    item.courseName ||
    '';

  return (
    <article
      className={`reco-card tone-${theme.tone} bucket-${bucket}${isTopPick ? ' is-top-pick' : ''}`}
    >
      {/* Colorful Playful Card Header Strip */}
      <div className={`reco-card-banner tone-${theme.tone}`}>
        <div className="reco-banner-bubbles" aria-hidden="true">
          <span className="rb rb-1" />
          <span className="rb rb-2" />
        </div>

        <div className="reco-card-top">
          <div className="reco-card-pills">
            {isTopPick && (
              <span className="reco-pill reco-top-pill">
                <AppIcon icon="twemoji:glowing-star" aria-hidden="true" /> Top Pick
              </span>
            )}
            <span className="reco-pill reco-subject-pill">
              <AppIcon icon={theme.icon} aria-hidden="true" />
              {subject}
            </span>
          </div>

          <div className="reco-card-controls">
            <button
              type="button"
              className={`reco-mini-circle${isHelpful ? ' is-helpful' : ''}`}
              aria-label="Like this pick"
              aria-pressed={isHelpful}
              title={isHelpful ? 'Liked!' : 'Like this pick'}
              onClick={(event) => onHelpful(event, item)}
            >
              <AppIcon
                icon={isHelpful ? 'twemoji:sparkling-heart' : 'twemoji:thumbs-up'}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              className="reco-mini-circle reco-dismiss-btn"
              aria-label={`Hide ${item.title}`}
              title="Hide"
              onClick={(event) => onDismiss(event, item)}
            >
              <AppIcon icon="twemoji:cross-mark" />
            </button>
          </div>
        </div>

        <div className="reco-card-icon-bubble" aria-hidden="true">
          <AppIcon icon={item.icon || theme.icon} />
        </div>
      </div>

      {/* Clean Simple Card Body */}
      <div className="reco-card-body">
        <h3 className="reco-card-title">{item.title}</h3>
        {shortText && <p className="reco-card-summary">{shortText}</p>}

        <div className="reco-card-footer">
          <button
            type="button"
            className={`reco-card-action tone-${theme.tone}`}
            onClick={(event) => onOpen(event, item)}
          >
            <span>{actionLabel}</span>
            <AppIcon icon="twemoji:rocket" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};

const RecommendationSection = ({
  title,
  icon,
  items,
  helpfulIds,
  onHelpful,
  onOpen,
  onDismiss
}) => {
  if (!items.length) return null;

  return (
    <section className="reco-section">
      <div className="reco-section-title">
        <h2>
          <AppIcon icon={icon} aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <span className="reco-count">{items.length}</span>
      </div>

      <div className="reco-grid">
        {items.map((item, index) => {
          const itemKey = item.recommendationId || `${item.title}-${index}`;
          return (
            <RecommendationCard
              key={itemKey}
              item={item}
              index={index}
              isHelpful={Boolean(helpfulIds[item.recommendationId])}
              onHelpful={onHelpful}
              onOpen={onOpen}
              onDismiss={onDismiss}
            />
          );
        })}
      </div>
    </section>
  );
};

const Recommendations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { user } = useUser();
  const { progress } = useProgress();
  const studentId = resolveStudentUserId(user);

  const [bundle, setBundle] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [helpfulIds, setHelpfulIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const requestContextRef = useRef({
    user,
    progress,
    routeState: location.state,
    triggerMascotVoice
  });

  requestContextRef.current = {
    user,
    progress,
    routeState: location.state,
    triggerMascotVoice
  };

  const loadRecommendations = useCallback(async (forceRefresh = false) => {
    const requestContext = requestContextRef.current;
    setError('');
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await fetchPersonalizedRecommendations({
        user: requestContext.user,
        progress: requestContext.progress,
        routeState: requestContext.routeState || {},
        forceRefresh
      });

      if (!result || typeof result !== 'object') {
        throw new Error('Empty recommendation response.');
      }

      setBundle(result);
      if (result.mascotTip) {
        requestContext.triggerMascotVoice(result.mascotTip);
      }
    } catch (requestError) {
      console.error('Unable to load recommendations:', requestError);
      setError('Could not load recommendations. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setBundle(null);
    setActiveFilter('all');
    setSubjectFilter('all');
    loadRecommendations(false);
  }, [studentId, loadRecommendations]);

  const handleOpenItem = useCallback(
    (event, item) => {
      event?.stopPropagation();
      if (!item) return;
      triggerMascotVoice(item.title);
      recordRecommendationFeedback(user, item.recommendationId, 'CLICKED').catch(() => {});
      navigate(item.targetPath || '/courses', {
        state:
          item.navigationState && Object.keys(item.navigationState).length > 0
            ? item.navigationState
            : undefined
      });
    },
    [navigate, triggerMascotVoice, user]
  );

  const handleDismissItem = useCallback(
    (event, item) => {
      event.stopPropagation();
      setBundle((previous) => {
        if (!previous) return previous;
        const keep = (items = []) =>
          items.filter((candidate) => candidate.recommendationId !== item.recommendationId);
        return {
          ...previous,
          recommendations: keep(previous.recommendations),
          recommendedCourses: keep(previous.recommendedCourses),
          recommendedActivities: keep(previous.recommendedActivities),
          studyTips: keep(previous.studyTips)
        };
      });
      recordRecommendationFeedback(user, item.recommendationId, 'DISMISSED').catch(() => {});
    },
    [user]
  );

  const handleHelpfulVote = useCallback(
    (event, item) => {
      event.stopPropagation();
      const recId = item?.recommendationId;
      if (!recId || helpfulIds[recId]) return;
      setHelpfulIds((prev) => ({ ...prev, [recId]: true }));
      recordRecommendationFeedback(user, recId, 'HELPFUL', 5).catch(() => {});
    },
    [helpfulIds, user]
  );

  const profile = bundle?.profile || {};
  const analysis = bundle?.analysis || {};
  const allRecommendations = asList(bundle?.recommendations);

  const rawActivities = useMemo(
    () =>
      asList(bundle?.recommendedActivities).length > 0
        ? asList(bundle.recommendedActivities)
        : allRecommendations.filter((item) => ['ACTIVITY', 'AI_PRACTICE'].includes(item.itemType)),
    [bundle?.recommendedActivities, allRecommendations]
  );

  const rawCourses = useMemo(
    () =>
      asList(bundle?.recommendedCourses).length > 0
        ? asList(bundle.recommendedCourses)
        : allRecommendations.filter((item) => item.itemType === 'COURSE'),
    [bundle?.recommendedCourses, allRecommendations]
  );

  const rawStudyTips = useMemo(
    () =>
      asList(bundle?.studyTips).length > 0
        ? asList(bundle.studyTips)
        : allRecommendations.filter((item) => item.itemType === 'STUDY_TIP'),
    [bundle?.studyTips, allRecommendations]
  );

  const availableSubjects = useMemo(() => {
    const unique = new Set();
    [...rawActivities, ...rawCourses, ...rawStudyTips].forEach((item) => {
      if (item?.subject && item.subject !== 'General') {
        unique.add(item.subject);
      }
    });
    return Array.from(unique);
  }, [rawActivities, rawCourses, rawStudyTips]);

  const filterBySubject = useCallback(
    (items) => {
      if (subjectFilter === 'all') return items;
      return items.filter((item) => (item.subject || 'General') === subjectFilter);
    },
    [subjectFilter]
  );

  const recommendedActivities = useMemo(
    () => filterBySubject(rawActivities),
    [filterBySubject, rawActivities]
  );
  const recommendedCourses = useMemo(
    () => filterBySubject(rawCourses),
    [filterBySubject, rawCourses]
  );
  const studyTips = useMemo(
    () => filterBySubject(rawStudyTips),
    [filterBySubject, rawStudyTips]
  );

  const firstName =
    String(profile.studentName || user?.fullName || 'Explorer').trim().split(/\s+/)[0] ||
    'Explorer';
  const tierInfo = TIER_META[analysis.performanceTier] || TIER_META.STARTER;

  const filterTabs = [
    {
      value: 'all',
      label: 'All',
      icon: 'twemoji:sparkles',
      count: rawActivities.length + rawCourses.length + rawStudyTips.length
    },
    { value: 'activities', label: 'Quests', icon: 'twemoji:world-map', count: rawActivities.length },
    { value: 'courses', label: 'Courses', icon: 'twemoji:books', count: rawCourses.length },
    { value: 'tips', label: 'Boosts', icon: 'twemoji:light-bulb', count: rawStudyTips.length }
  ];

  const visibleCount =
    (activeFilter === 'all' || activeFilter === 'activities' ? recommendedActivities.length : 0) +
    (activeFilter === 'all' || activeFilter === 'courses' ? recommendedCourses.length : 0) +
    (activeFilter === 'all' || activeFilter === 'tips' ? studyTips.length : 0);

  if (loading && !bundle) {
    return (
      <div className="recommendations-page">
        <div className="reco-loading-state glass-panel" role="status" aria-live="polite">
          <div className="reco-loading-orb">
            <AppIcon icon="twemoji:compass" />
          </div>
          <h1>Finding your next adventure...</h1>
          <div className="reco-loading-grid" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    );
  }

  if (!bundle && error) {
    return (
      <div className="recommendations-page">
        <div className="reco-error-state glass-panel" role="alert">
          <AppIcon icon="twemoji:warning" />
          <h1>Compass needs a reset</h1>
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={() => loadRecommendations(false)}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="recommendations-page">
      {/* Compact Friendly Header + Bubbles Tip */}
      <section className="reco-hero glass-panel">
        <div className="reco-hero-top">
          <div className="reco-hero-title-block">
            <div className="reco-hero-badges">
              <span className="reco-tier-pill">
                <AppIcon icon={tierInfo.icon} aria-hidden="true" />
                {tierInfo.label}
              </span>
              <button
                type="button"
                className="reco-refresh-btn"
                onClick={() => loadRecommendations(true)}
                disabled={refreshing}
              >
                <AppIcon
                  icon="twemoji:counterclockwise-arrows-button"
                  className={refreshing ? 'is-spinning' : ''}
                  aria-hidden="true"
                />
                {refreshing ? 'Updating...' : 'Refresh'}
              </button>
            </div>
            <h1>
              {firstName}&apos;s <span>Next Steps</span>
            </h1>
          </div>

          <div className="reco-mascot-pill">
            <img src="/octopus.png" alt="Bubbles Mascot" />
            <p>
              {bundle?.mascotTip ||
                analysis.insightHeadline ||
                `Pick a fun adventure to dive into next, ${firstName}!`}
            </p>
            <button
              type="button"
              className="reco-voice-btn"
              aria-label="Hear Bubbles tip"
              title="Hear tip"
              onClick={() =>
                triggerMascotVoice(
                  bundle?.mascotTip ||
                    analysis.insightHeadline ||
                    `Keep exploring, ${firstName}!`
                )
              }
            >
              <AppIcon icon="twemoji:speaker-high-volume" />
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="reco-inline-error" role="alert">
          <AppIcon icon="twemoji:warning" /> {error}
        </div>
      )}

      {/* Full-Width Playful Recommendations Workspace */}
      <main className="reco-main-content">
        <div className="reco-toolbar">
          <div className="reco-filter-bar" role="tablist" aria-label="Recommendation filters">
            {filterTabs.map((filter) => (
              <button
                key={filter.value}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.value}
                className={activeFilter === filter.value ? 'active' : ''}
                onClick={() => setActiveFilter(filter.value)}
              >
                <AppIcon icon={filter.icon} aria-hidden="true" />
                <span>{filter.label}</span>
                <em className="reco-tab-count">{filter.count}</em>
              </button>
            ))}
          </div>

          {availableSubjects.length > 1 && (
            <div className="reco-subject-filter-row" aria-label="Filter by subject">
              <button
                type="button"
                className={subjectFilter === 'all' ? 'active' : ''}
                onClick={() => setSubjectFilter('all')}
              >
                All Subjects
              </button>
              {availableSubjects.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  className={subjectFilter === subj ? 'active' : ''}
                  onClick={() => setSubjectFilter(subj)}
                >
                  {subj}
                </button>
              ))}
            </div>
          )}
        </div>

        {visibleCount === 0 ? (
          <div className="reco-empty-state glass-panel">
            <AppIcon icon="twemoji:seedling" className="reco-empty-svg" />
            <h3>No picks in this view</h3>
            <div className="reco-empty-actions">
              {(activeFilter !== 'all' || subjectFilter !== 'all') && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setActiveFilter('all');
                    setSubjectFilter('all');
                  }}
                >
                  Show All
                </button>
              )}
              <button type="button" className="btn-primary" onClick={() => navigate('/courses')}>
                Courses
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate('/generate-activity')}
              >
                Practice
              </button>
            </div>
          </div>
        ) : (
          <div className="reco-sections">
            {(activeFilter === 'all' || activeFilter === 'activities') && (
              <RecommendationSection
                title="Quests & AI Practice"
                icon="twemoji:world-map"
                items={recommendedActivities}
                helpfulIds={helpfulIds}
                onHelpful={handleHelpfulVote}
                onOpen={handleOpenItem}
                onDismiss={handleDismissItem}
              />
            )}
            {(activeFilter === 'all' || activeFilter === 'courses') && (
              <RecommendationSection
                title="Courses"
                icon="twemoji:books"
                items={recommendedCourses}
                helpfulIds={helpfulIds}
                onHelpful={handleHelpfulVote}
                onOpen={handleOpenItem}
                onDismiss={handleDismissItem}
              />
            )}
            {(activeFilter === 'all' || activeFilter === 'tips') && (
              <RecommendationSection
                title="Study Boosts"
                icon="twemoji:light-bulb"
                items={studyTips}
                helpfulIds={helpfulIds}
                onHelpful={handleHelpfulVote}
                onOpen={handleOpenItem}
                onDismiss={handleDismissItem}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Recommendations;
