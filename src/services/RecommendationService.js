import { resolveStudentUserId, fetchStudentEnrollments } from './EnrollmentService';
import { fetchPublishedCourses } from './CourseService';

const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8087';
const RECOMMENDATION_SERVICE_URL =
  import.meta.env.VITE_RECOMMENDATION_SERVICE_URL || 'http://localhost:8092';
const ENROLLMENT_SERVICE_URL =
  import.meta.env.VITE_ENROLLMENT_SERVICE_URL || 'http://localhost:8084';

const PREF_STORAGE_PREFIX = 'student_learning_preferences_';

const isValidJwt = (tok) => {
  if (typeof tok !== 'string') return false;
  const parts = tok.split('.');
  if (parts.length !== 3 || parts[0].length < 8) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (payload && typeof payload.exp === 'number') {
      return payload.exp * 1000 > Date.now() + 15000;
    }
    return true;
  } catch (_) {
    return false;
  }
};

const buildHeaders = (hasBody = false) => {
  const rawToken = localStorage.getItem('access_token') || localStorage.getItem('token');
  const token = isValidJwt(rawToken) ? rawToken : null;
  return {
    Accept: 'application/json',
    ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

async function fetchWithGatewayFallback(path, options = {}, directBase = RECOMMENDATION_SERVICE_URL) {
  const targets = [`${GATEWAY_URL}${path}`, `${directBase}${path}`];
  let lastErr = null;
  for (const url of targets) {
    try {
      const headers = buildHeaders(Boolean(options.body));
      let resp = await fetch(url, { ...options, headers, cache: 'no-store' });
      if (resp.status === 401 && headers.Authorization) {
        const noAuthHeaders = { ...headers };
        delete noAuthHeaders.Authorization;
        resp = await fetch(url, { ...options, headers: noAuthHeaders, cache: 'no-store' });
      }
      if (resp.ok) {
        return await resp.json();
      }
      lastErr = new Error(`HTTP ${resp.status}`);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Recommendation service unreachable');
}

export const LEARNING_STYLE_OPTIONS = [
  { value: 'VISUAL', label: 'Visual Explorer', icon: 'twemoji:eyes' },
  { value: 'INTERACTIVE', label: 'Interactive Quests', icon: 'twemoji:video-game' },
  { value: 'STEP_BY_STEP', label: 'Step-by-Step', icon: 'twemoji:footprints' },
  { value: 'PRACTICE_FIRST', label: 'Practice First', icon: 'twemoji:rocket' },
  { value: 'ANALYTICAL', label: 'Problem Solver', icon: 'twemoji:brain' }
];

export const DIFFICULTY_OPTIONS = [
  { value: 'ADAPTIVE', label: 'Adaptive (Auto)' },
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Hard' }
];

export const readLocalPreferences = (user) => {
  const userId = resolveStudentUserId(user);
  try {
    const raw = localStorage.getItem(`${PREF_STORAGE_PREFIX}${userId}`);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {
    userId,
    learningStyle: user?.learningStyle || 'INTERACTIVE',
    difficultyLevel: user?.difficultyLevel || 'ADAPTIVE'
  };
};

const writeLocalPreferences = (userId, pref) => {
  try {
    localStorage.setItem(`${PREF_STORAGE_PREFIX}${userId}`, JSON.stringify(pref));
  } catch (_) {}
};

/**
 * Fetch student learning preferences from Student Settings API (/api/v1/preferences)
 */
export async function fetchStudentLearningPreference(user) {
  const userId = resolveStudentUserId(user);
  const local = readLocalPreferences(user);
  const endpoints = [
    `${GATEWAY_URL}/api/v1/preferences/user/${userId}`,
    `${ENROLLMENT_SERVICE_URL}/api/v1/preferences/user/${userId}`
  ];

  for (const url of endpoints) {
    try {
      const resp = await fetch(url, { method: 'GET', headers: buildHeaders(false), cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        const normalized = {
          userId,
          learningStyle: data.learningStyle || local.learningStyle || 'INTERACTIVE',
          difficultyLevel: data.difficultyLevel || local.difficultyLevel || 'ADAPTIVE'
        };
        writeLocalPreferences(userId, normalized);
        return normalized;
      }
    } catch (_) {}
  }
  return local;
}

/**
 * Save student learning preferences via Student Settings Service (PUT -> POST upsert)
 */
export async function saveStudentLearningPreference(user, { learningStyle, difficultyLevel }) {
  const userId = resolveStudentUserId(user);
  const payload = {
    userId,
    learningStyle: learningStyle || 'INTERACTIVE',
    difficultyLevel: difficultyLevel || 'ADAPTIVE'
  };
  writeLocalPreferences(userId, payload);

  const bases = [GATEWAY_URL, ENROLLMENT_SERVICE_URL];
  for (const base of bases) {
    try {
      const putResp = await fetch(`${base}/api/v1/preferences/user/${userId}`, {
        method: 'PUT',
        headers: buildHeaders(true),
        body: JSON.stringify(payload)
      });
      if (putResp.ok) {
        return await putResp.json();
      }
      if (putResp.status === 404) {
        const postResp = await fetch(`${base}/api/v1/preferences`, {
          method: 'POST',
          headers: buildHeaders(true),
          body: JSON.stringify(payload)
        });
        if (postResp.ok) {
          return await postResp.json();
        }
      }
    } catch (_) {}
  }
  return payload;
}

/**
 * Gather student context snapshot to combine with live backend microservice collection
 */
async function buildClientContextSnapshot(user, progress, pref, routeState = {}, forceRefresh = false) {
  const [courses, enrollments] = await Promise.all([
    fetchPublishedCourses().catch(() => []),
    fetchStudentEnrollments(user).catch(() => [])
  ]);

  let creatorActivities = [];
  try {
    const stored = JSON.parse(localStorage.getItem('activities') || localStorage.getItem('creator_activities') || '[]');
    if (Array.isArray(stored)) creatorActivities = stored;
  } catch (_) {}

  const routePct =
    routeState?.score !== undefined && routeState?.total
      ? Math.round((Number(routeState.score) / Math.max(1, Number(routeState.total))) * 100)
      : routeState?.percentage ?? null;

  return {
    studentName: user?.fullName || user?.username || 'Explorer',
    email: user?.email || null,
    gradeLevel: user?.grade || 'Grade 4',
    learningStyle: pref?.learningStyle || user?.learningStyle || 'INTERACTIVE',
    difficultyLevel: pref?.difficultyLevel || user?.difficultyLevel || 'ADAPTIVE',
    starsEarned: progress?.starsEarned ?? 0,
    averageScore: progress?.averageScore ?? 0,
    mapActivitiesDone: progress?.mapActivitiesDone ?? 0,
    practiceActivitiesDone: progress?.practiceActivitiesDone ?? 0,
    currentStreakDays: progress?.currentStreakDays ?? 1,
    subjectProgress: progress?.subjectProgress || {},
    completedMapActivities: progress?.completedMapActivities || {},
    recentScores: progress?.recentScores || [],
    badges: progress?.badges || [],
    enrollments: Array.isArray(enrollments) ? enrollments : [],
    courses: Array.isArray(courses) ? courses : [],
    // The recommendation service owns the catalog collection in the architecture.
    // Keeping modules out of the browser snapshot avoids one request per course.
    modules: [],
    activities: creatorActivities,
    lastScorePercentage: routePct,
    lastSubject: routeState?.subject || null,
    lastModuleId: routeState?.moduleId ? Number(routeState.moduleId) : null,
    lastModuleTitle: routeState?.module || null,
    forceRefresh
  };
}

/**
 * Fallback recommendations strictly used when both API Gateway and Recommendation Service are offline
 */
function buildOfflineFallbackBundle(user, progress, pref, snapshot) {
  const avg = Number(progress?.averageScore || snapshot?.lastScorePercentage || 0);
  const weakSubjects = Object.entries(progress?.subjectProgress || {})
    .filter(([, v]) => Number(v?.percentage || 0) < 40)
    .map(([k]) => k);

  const courses = (snapshot?.courses || []).slice(0, 4).map((c, idx) => ({
    recommendationId: `offline-course-${c.courseId || c.id || idx}`,
    itemType: 'COURSE',
    actionType: 'ENROLL',
    title: c.title,
    description: c.description || `${c.subject} • ${c.gradeLevel || user?.grade || 'Grade 4'}`,
    subject: c.subject || 'General',
    gradeLevel: c.gradeLevel || user?.grade || 'Grade 4',
    difficulty: 'MEDIUM',
    courseId: c.courseId || c.id,
    icon: c.image || 'twemoji:books',
    targetPath: '/courses',
    navigationState: { category: c.subject },
    reason: weakSubjects.includes(c.subject)
      ? `Strengthen your ${c.subject} foundation.`
      : `Matched to ${user?.grade || 'Grade 4'} curriculum.`,
    tags: [c.subject || 'Course', c.gradeLevel || 'Grade 4'],
    priorityScore: 82 - idx * 4,
    rank: idx + 1
  }));

  const targetSubject = weakSubjects[0] || 'Mathematics';
  const activities = [
    {
      recommendationId: 'offline-act-map',
      itemType: 'ACTIVITY',
      actionType: 'PLAY_MAP',
      title: `${targetSubject} Activity Map Quest`,
      description: `${targetSubject} • Earn Stars & Permanent Batches`,
      subject: targetSubject,
      gradeLevel: user?.grade || 'Grade 4',
      difficulty: avg >= 80 ? 'HARD' : avg >= 55 ? 'MEDIUM' : 'EASY',
      icon: 'twemoji:world-map',
      targetPath: '/courses',
      navigationState: { category: targetSubject },
      reason: 'Complete uploaded Content Creator activities on the Activity Map to unlock tier batches!',
      tags: ['Activity Map', targetSubject],
      priorityScore: 90,
      rank: 1
    },
    {
      recommendationId: 'offline-act-practice',
      itemType: 'AI_PRACTICE',
      actionType: 'GENERATE_PRACTICE',
      title: `${targetSubject} AI Practice Boost`,
      description: `AI Practice • ${pref?.learningStyle || 'Interactive'}`,
      subject: targetSubject,
      gradeLevel: user?.grade || 'Grade 4',
      difficulty: avg >= 80 ? 'HARD' : avg >= 55 ? 'MEDIUM' : 'EASY',
      icon: 'twemoji:sparkles',
      targetPath: '/generate-activity',
      navigationState: { subject: targetSubject },
      reason: 'Practice personalized AI questions before your next map challenge.',
      tags: ['AI Practice', targetSubject],
      priorityScore: 84,
      rank: 2
    }
  ];

  const mascotTip =
    avg >= 80
      ? `Awesome ${avg}% score! You are ready to clear harder Activity Map stages and earn your Ocean Champion batch!`
      : `Let's focus on ${targetSubject} modules to strengthen your skills and unlock your next Activity Map batch!`;

  return {
    userId: resolveStudentUserId(user),
    generatedAt: new Date().toISOString(),
    cacheHit: false,
    fallbackMode: true,
    mascotTip,
    profile: {
      userId: resolveStudentUserId(user),
      studentName: user?.fullName || 'Explorer',
      gradeLevel: user?.grade || 'Grade 4',
      learningStyle: pref?.learningStyle || 'INTERACTIVE',
      difficultyPreference: pref?.difficultyLevel || 'ADAPTIVE',
      earnedBatchesCount: (progress?.badges || []).filter((b) => b.earned).length,
      averageScore: avg,
      mapActivitiesDone: progress?.mapActivitiesDone || 0
    },
    analysis: {
      performanceTier: avg >= 80 ? 'PROFICIENT' : avg > 0 ? 'DEVELOPING' : 'STARTER',
      recommendedDifficulty: avg >= 80 ? 'HARD' : avg >= 55 ? 'MEDIUM' : 'EASY',
      weakSubjects,
      strongSubjects: [],
      badgeOpportunities: []
    },
    recommendations: [...activities, ...courses],
    recommendedCourses: courses,
    recommendedActivities: activities,
    studyTips: [],
    sourceHealth: { recommendationService: 'offline_fallback' }
  };
}

/**
 * Generate & fetch full personalized recommendations via AI Recommendation Service (:8092 / Gateway :8087)
 */
export async function fetchPersonalizedRecommendations({
  user,
  progress,
  routeState = {},
  forceRefresh = false
}) {
  const userId = resolveStudentUserId(user);
  const pref = await fetchStudentLearningPreference(user);

  try {
    // Follow the architecture's cache-first read path on page load. The service
    // collects the upstream microservice signals when it needs to regenerate.
    // A client snapshot is only sent for an explicit refresh or preference change.
    const requestOptions = forceRefresh
      ? {
          method: 'POST',
          body: JSON.stringify(
            await buildClientContextSnapshot(user, progress, pref, routeState, true)
          )
        }
      : { method: 'GET' };
    const bundle = await fetchWithGatewayFallback(
      forceRefresh
        ? `/api/v1/recommendations/user/${userId}/generate`
        : `/api/v1/recommendations/user/${userId}`,
      requestOptions
    );
    return { ...bundle, preferences: pref, fallbackMode: false };
  } catch (err) {
    console.warn('Recommendation Service unreachable, using local fallback:', err.message);
    const clientContext = await buildClientContextSnapshot(
      user,
      progress,
      pref,
      routeState,
      forceRefresh
    );
    return {
      ...buildOfflineFallbackBundle(user, progress, pref, clientContext),
      preferences: pref
    };
  }
}

export async function recordRecommendationFeedback(user, recommendationId, action, rating = null) {
  if (!recommendationId || String(recommendationId).startsWith('offline-')) return null;
  const userId = resolveStudentUserId(user);
  try {
    return await fetchWithGatewayFallback(
      `/api/v1/recommendations/${encodeURIComponent(recommendationId)}/feedback?userId=${userId}`,
      {
        method: 'POST',
        body: JSON.stringify({ action, ...(rating ? { rating } : {}) })
      }
    );
  } catch (_) {
    return null;
  }
}

export async function notifyActivityCompletedForRecommendations(user, payload = {}) {
  const userId = resolveStudentUserId(user);
  try {
    return await fetchWithGatewayFallback('/api/v1/recommendations/events/activity-completed', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        activityId: payload.activityId || null,
        moduleId: payload.moduleId || null,
        courseId: payload.courseId || null,
        subjectName: payload.subjectName || null,
        scorePercentage: payload.scorePercentage ?? null,
        source: payload.source || null
      })
    });
  } catch (_) {
    return null;
  }
}

export default {
  LEARNING_STYLE_OPTIONS,
  DIFFICULTY_OPTIONS,
  fetchStudentLearningPreference,
  saveStudentLearningPreference,
  fetchPersonalizedRecommendations,
  recordRecommendationFeedback,
  notifyActivityCompletedForRecommendations
};
