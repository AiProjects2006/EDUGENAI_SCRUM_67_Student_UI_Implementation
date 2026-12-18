import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useProgress } from '../../../context/ProgressContext';
import { useUser } from '../../../context/UserContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { resolveStudentUserId } from '../../../services/EnrollmentService';
<<<<<<< Updated upstream
import { STAGE_REWARD_BADGES } from '../activity-map/oceanStages';
import {
  DIFFICULTY_OPTIONS,
  LEARNING_STYLE_OPTIONS,
  fetchPersonalizedRecommendations,
  readLocalPreferences,
  recordRecommendationFeedback,
  saveStudentLearningPreference
=======
import {
  fetchPersonalizedRecommendations,
  recordRecommendationFeedback
>>>>>>> Stashed changes
} from '../../../services/RecommendationService';
import './Recommendations.css';

const ACTION_LABEL_MAP = {
  ENROLL: 'Explore',
  RESUME: 'Continue',
<<<<<<< Updated upstream
  PLAY_MAP: 'Start quest',
  RETRY_MAP: 'Try again',
  GENERATE_PRACTICE: 'Practice',
  REVIEW_NOTES: 'Review notes',
  EARN_BADGE: 'View goal'
};

const SCORE_FACTORS = [
  { key: 'weaknessUrgency', label: 'Skill focus', max: 35, tone: 'coral' },
  { key: 'curriculumContinuity', label: 'Course continuity', max: 25, tone: 'aqua' },
  { key: 'gradeAndDifficultyFit', label: 'Level fit', max: 20, tone: 'mint' },
  { key: 'learningStyleMatch', label: 'Style match', max: 10, tone: 'gold' },
  { key: 'badgeOpportunity', label: 'Badge boost', max: 10, tone: 'violet' },
  { key: 'aiAgentFit', label: 'AI pick', max: 15, tone: 'spark' }
];

=======
  PLAY_MAP: 'Start Quest',
  RETRY_MAP: 'Try Again',
  GENERATE_PRACTICE: 'Practice',
  REVIEW_NOTES: 'Read Notes',
  EARN_BADGE: 'Play Now'
};

>>>>>>> Stashed changes
const TIER_META = {
  STARTER: { label: 'Starter', icon: 'twemoji:seedling' },
  DEVELOPING: { label: 'Explorer', icon: 'twemoji:compass' },
  PROFICIENT: { label: 'Navigator', icon: 'twemoji:star' },
  ADVANCED: { label: 'Champion', icon: 'twemoji:trophy' }
};

<<<<<<< Updated upstream
const asList = (value) => (Array.isArray(value) ? value : []);

const prettyEnum = (value, fallback = 'Adaptive') => {
  if (!value) return fallback;
  return String(value)
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const subjectClassName = (subject = '') =>
  String(subject || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'general';

const formatMatchPercent = (value) =>
  Math.round(Math.max(0, Math.min(100, Number(value) || 0)));

const formatDuration = (value) => {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value === 'number' && Number.isFinite(value)) return `${value} min`;
  const text = String(value).trim();
  if (!text) return '';
  return /min|hour/i.test(text) ? text : `${text} min`;
};

const getItemTypeLabel = (itemType) =>
  itemType === 'AI_PRACTICE' ? 'AI Practice' : prettyEnum(itemType, 'Pick');

=======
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

>>>>>>> Stashed changes
const getItemCategoryBucket = (item) => {
  if (!item) return 'tips';
  if (item.itemType === 'COURSE') return 'courses';
  if (['ACTIVITY', 'AI_PRACTICE'].includes(item.itemType)) return 'activities';
  return 'tips';
};

<<<<<<< Updated upstream
const isAiPickedItem = (item) =>
  Boolean(
    (Array.isArray(item?.tags) && item.tags.some((t) => /ai pick/i.test(String(t)))) ||
      Number(item?.scoreBreakdown?.aiAgentFit || 0) > 0
  );

const MetricChip = ({ icon, label, value, tone = 'aqua' }) => (
  <div className={`reco-metric tone-${tone}`}>
    <span className="reco-metric-icon" aria-hidden="true">
      <AppIcon icon={icon} />
    </span>
    <div className="reco-metric-copy">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  </div>
);

const CardDetailsDrawer = ({ item, duration }) => {
  const breakdown = item?.scoreBreakdown || {};
  const activeFactors = SCORE_FACTORS.filter(
    (factor) => Number(breakdown[factor.key] || 0) > 0
  );

  return (
    <div className="reco-card-drawer">
      {item?.reason && <p className="reco-drawer-reason">{item.reason}</p>}
      {!item?.reason && item?.description && (
        <p className="reco-drawer-reason">{item.description}</p>
      )}

      {(item?.gradeLevel || duration) && (
        <div className="reco-drawer-meta">
          {item.gradeLevel && <span>{item.gradeLevel}</span>}
          {duration && <span>{duration}</span>}
        </div>
      )}

      {activeFactors.length > 0 && (
        <div className="reco-factor-list">
          {activeFactors.map((factor) => {
            const pts = Number(breakdown[factor.key] || 0);
            const pct = Math.min(100, Math.round((pts / factor.max) * 100));
            return (
              <div className="reco-factor-row" key={factor.key}>
                <div className="reco-factor-meta">
                  <span>{factor.label}</span>
                  <strong>+{pts.toFixed(1).replace(/\.0$/, '')}</strong>
                </div>
                <div className="reco-factor-track" aria-hidden="true">
                  <span
                    className={`tone-${factor.tone}`}
                    style={{ width: `${Math.max(10, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const RecommendationCard = ({
  item,
  cardId,
  isExpanded,
  isHelpful,
  onToggleDetails,
=======
const RecommendationCard = ({
  item,
  index,
  isHelpful,
>>>>>>> Stashed changes
  onHelpful,
  onOpen,
  onDismiss
}) => {
  const actionLabel = ACTION_LABEL_MAP[item.actionType] || 'Open';
  const subject = item.subject || 'General';
<<<<<<< Updated upstream
  const matchPercent = formatMatchPercent(item.priorityScore);
  const aiPick = isAiPickedItem(item);
  const isTopPick = Number(item.rank) === 1;
  const locationText =
    item.moduleTitle || item.courseTitle || item.courseName || item.activityTitle;
  const duration = formatDuration(
    item.estimatedMinutes || item.durationMinutes || item.timeEstimate || item.duration
  );
  const hasBreakdown = Object.values(item.scoreBreakdown || {}).some((val) => Number(val) > 0);
  const hasDetails = Boolean(item.reason || item.description || hasBreakdown || duration);

  return (
    <article
      className={`reco-card bucket-${getItemCategoryBucket(item)}${isTopPick ? ' is-top-pick' : ''}`}
    >
      <div className="reco-card-top">
        <div className="reco-card-identity">
          <div className={`reco-card-icon subject-${subjectClassName(subject)}`} aria-hidden="true">
            <AppIcon icon={item.icon || 'twemoji:sparkles'} />
          </div>
          <div className="reco-card-pills">
            {isTopPick && (
              <span className="reco-pill reco-top-pill">
                <AppIcon icon="twemoji:glowing-star" aria-hidden="true" /> #1 Best
              </span>
            )}
            <span className="reco-pill reco-type-pill">{getItemTypeLabel(item.itemType)}</span>
            {aiPick && (
              <span className="reco-pill reco-ai-pill">
                <AppIcon icon="twemoji:sparkles" aria-hidden="true" /> AI
              </span>
            )}
          </div>
        </div>

        <div className="reco-card-controls">
          <span className="reco-match-badge">{matchPercent}%</span>
          <button
            type="button"
            className="reco-dismiss-btn"
            aria-label={`Hide ${item.title}`}
            title="Hide"
            onClick={(event) => onDismiss(event, item)}
          >
            <AppIcon icon="twemoji:cross-mark" />
          </button>
        </div>
      </div>

      <h3 className="reco-card-title">{item.title}</h3>

      <p className="reco-card-subline">
        <span>{subject}</span>
        <span aria-hidden="true">•</span>
        <span>{prettyEnum(item.difficulty, 'Medium')}</span>
        {locationText && (
          <>
            <span aria-hidden="true">•</span>
            <span className="reco-subline-loc" title={locationText}>
              {locationText}
            </span>
          </>
        )}
      </p>

      <div className="reco-card-footer">
        <div className="reco-card-mini-actions">
          {hasDetails && (
            <button
              type="button"
              className={`reco-icon-btn${isExpanded ? ' is-open' : ''}`}
              aria-expanded={isExpanded}
              onClick={() => onToggleDetails(cardId)}
            >
              <AppIcon icon="twemoji:information" aria-hidden="true" />
              <span>{isExpanded ? 'Less' : 'Details'}</span>
            </button>
          )}
          <button
            type="button"
            className={`reco-icon-btn${isHelpful ? ' is-helpful' : ''}`}
            aria-label="Helpful"
            aria-pressed={isHelpful}
            onClick={(event) => onHelpful(event, item)}
          >
            <AppIcon
              icon={isHelpful ? 'twemoji:sparkling-heart' : 'twemoji:thumbs-up'}
              aria-hidden="true"
            />
          </button>
        </div>

        <button
          type="button"
          className="reco-card-action"
          onClick={(event) => onOpen(event, item)}
        >
          {actionLabel}
          <AppIcon icon="twemoji:right-arrow" aria-hidden="true" />
        </button>
      </div>

      {isExpanded && <CardDetailsDrawer item={item} duration={duration} />}
=======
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
>>>>>>> Stashed changes
    </article>
  );
};

const RecommendationSection = ({
  title,
  icon,
  items,
<<<<<<< Updated upstream
  expandedIds,
  helpfulIds,
  onToggleDetails,
=======
  helpfulIds,
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
              cardId={itemKey}
              isExpanded={Boolean(expandedIds[itemKey])}
              isHelpful={Boolean(helpfulIds[item.recommendationId])}
              onToggleDetails={onToggleDetails}
=======
              index={index}
              isHelpful={Boolean(helpfulIds[item.recommendationId])}
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
  const { user, updateUser } = useUser();
  const { progress } = useProgress();
  const studentId = resolveStudentUserId(user);

  const [learningStyle, setLearningStyle] = useState(
    () => readLocalPreferences(user).learningStyle || 'INTERACTIVE'
  );
  const [difficultyLevel, setDifficultyLevel] = useState(
    () => readLocalPreferences(user).difficultyLevel || 'ADAPTIVE'
  );
  const [bundle, setBundle] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [expandedIds, setExpandedIds] = useState({});
  const [helpfulIds, setHelpfulIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [preferenceSavedNotice, setPreferenceSavedNotice] = useState(false);
  const [error, setError] = useState('');


  // Dynamic recommendations based on score
  let initialCourses = [
    { id: 1, title: 'Creative Writing', description: 'Learn to write stories!', subject: 'english', icon: 'twemoji:open-book', path: '/notes' },
    { id: 2, title: 'Ocean Geography', description: 'Discover the deep blue!', subject: 'science', icon: 'twemoji:water-wave', path: '/notes' }
  ];
  
  let initialActivities = [
    { id: 1, title: 'Pizza Fractions', description: 'Math • Medium Difficulty', subject: 'math', icon: 'twemoji:pizza', path: '/activity-map' },
    { id: 2, title: 'Shark Habitats', description: 'Science • Easy Difficulty', subject: 'science', icon: 'twemoji:shark', path: '/activity-map' }
  ];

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

=======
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

>>>>>>> Stashed changes
      if (!result || typeof result !== 'object') {
        throw new Error('Empty recommendation response.');
      }

      setBundle(result);
<<<<<<< Updated upstream
      if (result.preferences) {
        setLearningStyle(result.preferences.learningStyle || 'INTERACTIVE');
        setDifficultyLevel(result.preferences.difficultyLevel || 'ADAPTIVE');
      }
=======
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
    const localPreferences = readLocalPreferences(user);
    setLearningStyle(localPreferences.learningStyle || 'INTERACTIVE');
    setDifficultyLevel(localPreferences.difficultyLevel || 'ADAPTIVE');
    setBundle(null);
    setActiveFilter('all');
    setSubjectFilter('all');
    setExpandedIds({});
=======
    setBundle(null);
    setActiveFilter('all');
    setSubjectFilter('all');
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
  const handleToggleDetails = useCallback((cardId) => {
    if (!cardId) return;
    setExpandedIds((prev) => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  }, []);

  const handlePreferenceSubmit = async (event) => {
    event.preventDefault();
    setSavingPreferences(true);
    setPreferenceSavedNotice(false);
    setError('');
    try {
      await saveStudentLearningPreference(user, { learningStyle, difficultyLevel });
      updateUser({ learningStyle, difficultyLevel });
      await loadRecommendations(true);
      setPreferenceSavedNotice(true);
    } catch (preferenceError) {
      console.error('Unable to save preferences:', preferenceError);
      setError('Could not save preferences.');
    } finally {
      setSavingPreferences(false);
    }
  };

=======
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
  const profileSubjects = useMemo(() => {
    const serviceStats = Object.entries(profile.subjectStats || {}).map(([subject, details]) => ({
      subject,
      percentage: Number(details?.masteryPercentage ?? details?.percentage ?? 0)
    }));
    if (serviceStats.length > 0) {
      return serviceStats.sort((a, b) => b.percentage - a.percentage).slice(0, 4);
    }
    return Object.entries(progress.subjectProgress || {})
      .map(([subject, details]) => ({
        subject,
        percentage: Number(details?.percentage || 0)
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 4);
  }, [profile.subjectStats, progress.subjectProgress]);

  const averageScore = Math.round(Number(profile.averageScore ?? progress.averageScore ?? 0));
  const badges = Array.isArray(progress.badges) ? progress.badges : [];
  const earnedBatchesCount = badges.filter((b) => b.earned).length;
  const streakDays = Number(profile.currentStreakDays ?? progress.currentStreakDays ?? 1);
  const firstName =
    String(profile.studentName || user?.fullName || 'Explorer').trim().split(/\s+/)[0] ||
    'Explorer';
  const focusSubjects = (
    asList(analysis.weakSubjects).length > 0
      ? asList(analysis.weakSubjects)
      : asList(analysis.untouchedSubjects)
  ).slice(0, 2);
  const strongSubjects = asList(analysis.strongSubjects).slice(0, 2);
  const stageImageById = useMemo(
    () => Object.fromEntries(STAGE_REWARD_BADGES.map((b) => [b.id, b.image])),
    []
  );
  const stageBadgeOpportunities = asList(analysis.badgeOpportunities).filter((b) =>
    String(b?.badgeId || '').startsWith('stage_')
  );
  const badgeOpportunities = (
    stageBadgeOpportunities.length > 0
      ? stageBadgeOpportunities
      : badges
          .filter((b) => !b.earned)
          .map((b) => ({
            badgeId: b.id,
            badgeName: b.name,
            icon: b.icon,
            image: b.image,
            progressText: b.requirement
          }))
  ).slice(0, 2);
  const tierInfo = TIER_META[analysis.performanceTier] || TIER_META.STARTER;
  const isLive = !bundle?.fallbackMode;
=======
  const firstName =
    String(profile.studentName || user?.fullName || 'Explorer').trim().split(/\s+/)[0] ||
    'Explorer';
  const tierInfo = TIER_META[analysis.performanceTier] || TIER_META.STARTER;
>>>>>>> Stashed changes

  const filterTabs = [
    {
      value: 'all',
      label: 'All',
<<<<<<< Updated upstream
      count: rawActivities.length + rawCourses.length + rawStudyTips.length
    },
    { value: 'activities', label: 'Quests', count: rawActivities.length },
    { value: 'courses', label: 'Courses', count: rawCourses.length },
    { value: 'tips', label: 'Boosts', count: rawStudyTips.length }
=======
      icon: 'twemoji:sparkles',
      count: rawActivities.length + rawCourses.length + rawStudyTips.length
    },
    { value: 'activities', label: 'Quests', icon: 'twemoji:world-map', count: rawActivities.length },
    { value: 'courses', label: 'Courses', icon: 'twemoji:books', count: rawCourses.length },
    { value: 'tips', label: 'Boosts', icon: 'twemoji:light-bulb', count: rawStudyTips.length }
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
          <h1>Finding your next steps...</h1>
          <div className="reco-loading-grid" aria-hidden="true">
            <span />
            <span />
=======
          <h1>Finding your next adventure...</h1>
          <div className="reco-loading-grid" aria-hidden="true">
            <span />
            <span />
            <span />
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
      {/* Compact Header + Bubbles Tip + 4 Mini Stats */}
=======
      {/* Compact Friendly Header + Bubbles Tip */}
>>>>>>> Stashed changes
      <section className="reco-hero glass-panel">
        <div className="reco-hero-top">
          <div className="reco-hero-title-block">
            <div className="reco-hero-badges">
              <span className="reco-tier-pill">
                <AppIcon icon={tierInfo.icon} aria-hidden="true" />
                {tierInfo.label}
              </span>
<<<<<<< Updated upstream
              <span className="reco-status-chip">
                <span
                  className={`reco-live-dot ${isLive ? 'is-live' : 'is-offline'}`}
                  aria-hidden="true"
                />
                {bundle?.fallbackMode ? 'Offline mode' : bundle?.cacheHit ? 'Cached' : 'AI Live'}
              </span>
=======
>>>>>>> Stashed changes
              <button
                type="button"
                className="reco-refresh-btn"
                onClick={() => loadRecommendations(true)}
<<<<<<< Updated upstream
                disabled={refreshing || savingPreferences}
=======
                disabled={refreshing}
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
                `Try a ${prettyEnum(analysis.recommendedDifficulty, 'medium').toLowerCase()} quest next!`}
=======
                `Pick a fun adventure to dive into next, ${firstName}!`}
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
        <div className="reco-metrics">
          <MetricChip icon="twemoji:direct-hit" label="Avg Score" value={`${averageScore}%`} tone="aqua" />
          <MetricChip
            icon="twemoji:trophy"
            label="Batches"
            value={`${earnedBatchesCount}/${badges.length || 5}`}
            tone="gold"
          />
          <MetricChip icon="twemoji:fire" label="Streak" value={`${streakDays}d`} tone="coral" />
          <MetricChip
            icon="twemoji:rocket"
            label="Level"
            value={prettyEnum(analysis.recommendedDifficulty, 'Medium')}
            tone="mint"
          />
        </div>
      </section>

      {error && (
        <div className="reco-inline-error" role="alert">
          <AppIcon icon="twemoji:warning" /> {error}
        </div>
      )}

      {bundle?.fallbackMode && (
        <div className="reco-fallback-notice">
          <AppIcon icon="twemoji:compass" />
          <span>Showing saved picks while reconnecting to the AI service.</span>
        </div>
      )}

      <div className="reco-content-layout">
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
                  All subjects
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
                    Show all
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
                  expandedIds={expandedIds}
                  helpfulIds={helpfulIds}
                  onToggleDetails={handleToggleDetails}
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
                  expandedIds={expandedIds}
                  helpfulIds={helpfulIds}
                  onToggleDetails={handleToggleDetails}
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
                  expandedIds={expandedIds}
                  helpfulIds={helpfulIds}
                  onToggleDetails={handleToggleDetails}
                  onHelpful={handleHelpfulVote}
                  onOpen={handleOpenItem}
                  onDismiss={handleDismissItem}
                />
              )}
            </div>
          )}
        </main>

        {/* Clean Compact Sidebar */}
        <aside className="reco-sidebar">
          <section className="reco-sidebar-panel glass-panel">
            <div className="reco-panel-heading">
              <h2>My Style &amp; Level</h2>
              <AppIcon icon="twemoji:artist-palette" aria-hidden="true" />
            </div>

            <form className="reco-preference-form" onSubmit={handlePreferenceSubmit}>
              <div className="reco-style-grid" role="radiogroup" aria-label="Learning style">
                {LEARNING_STYLE_OPTIONS.map((option) => {
                  const selected = learningStyle === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={savingPreferences || refreshing}
                      className={`reco-style-chip${selected ? ' is-selected' : ''}`}
                      onClick={() => {
                        setLearningStyle(option.value);
                        setPreferenceSavedNotice(false);
                      }}
                    >
                      <AppIcon icon={option.icon} aria-hidden="true" />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="reco-difficulty-pills" role="radiogroup" aria-label="Challenge level">
                {DIFFICULTY_OPTIONS.map((option) => {
                  const selected = difficultyLevel === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={savingPreferences || refreshing}
                      className={`reco-diff-pill${selected ? ' is-selected' : ''}`}
                      onClick={() => {
                        setDifficultyLevel(option.value);
                        setPreferenceSavedNotice(false);
                      }}
                    >
                      {option.value === 'ADAPTIVE' ? 'Auto' : option.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="reco-apply-btn"
                disabled={savingPreferences || refreshing}
              >
                {savingPreferences ? 'Updating...' : 'Update Path'}
              </button>

              {preferenceSavedNotice && (
                <p className="reco-saved-toast" role="status">
                  <AppIcon icon="twemoji:check-mark-button" aria-hidden="true" />
                  Updated!
                </p>
              )}
            </form>
          </section>

          <section className="reco-sidebar-panel glass-panel">
            <div className="reco-panel-heading">
              <h2>Subject Progress</h2>
              <AppIcon icon="twemoji:bar-chart" aria-hidden="true" />
            </div>

            <div className="reco-chip-summary">
              {focusSubjects.map((subject) => (
                <span className="reco-focus-tag" key={`f-${subject}`}>
                  Focus: {subject}
                </span>
              ))}
              {strongSubjects.map((subject) => (
                <span className="reco-strength-tag" key={`s-${subject}`}>
                  Strong: {subject}
                </span>
              ))}
            </div>

            {profileSubjects.length > 0 && (
              <div className="reco-subject-list">
                {profileSubjects.map((subject) => {
                  const pct = Math.round(Math.max(0, Math.min(100, subject.percentage)));
                  return (
                    <div className="reco-subject-row" key={subject.subject}>
                      <div className="reco-subject-row-label">
                        <span>{subject.subject}</span>
                        <strong>{pct}%</strong>
                      </div>
                      <div className="reco-subject-track">
                        <span style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {badgeOpportunities.length > 0 && (
            <section className="reco-sidebar-panel glass-panel">
              <div className="reco-panel-heading">
                <h2>Next Batches</h2>
                <AppIcon icon="twemoji:medal" aria-hidden="true" />
              </div>
              <div className="reco-badge-radar">
                {badgeOpportunities.map((badge) => {
                  const thumb = badge.image || stageImageById[badge.badgeId];
                  return (
                    <div className="reco-badge-item" key={badge.badgeId || badge.badgeName}>
                      <span className="reco-badge-icon" aria-hidden="true">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={badge.badgeName}
                            style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                        ) : (
                          <AppIcon icon={badge.icon || 'twemoji:trophy'} />
                        )}
                      </span>
                      <strong className="reco-badge-name">{badge.badgeName}</strong>
                      <span className="reco-badge-progress">{badge.progressText}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      </div>
=======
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
>>>>>>> Stashed changes
    </div>
  );
};

export default Recommendations;
