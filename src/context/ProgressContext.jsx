import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useUser } from './UserContext';
import { resolveStudentUserId } from '../services/EnrollmentService';
import {
  fetchStudentProgressSummary,
  fetchStudentActivityHistory,
  submitMapLevelComplete,
  submitPracticeActivityProgress
} from '../services/ProgressService';
import { notifyActivityCompletedForRecommendations } from '../services/RecommendationService';
import {
  STAGE_REWARD_BADGES,
  getOceanStageMeta,
  getCourseStageProgress
} from '../features/primary/activity-map/oceanStages';

const ProgressContext = createContext();

export const useProgress = () => useContext(ProgressContext);

// Only Activity-Map stage badges exist in the system
export const BADGE_CATALOG = [...STAGE_REWARD_BADGES];

const SUBJECT_COLOR_POOL = ['#ef476f', '#06d6a0', '#66f2ff', '#ffd166', '#a78bfa'];

const normalizeSubjectKey = (rawSubject = '') => {
  const clean = String(rawSubject || '').trim();
  if (!clean) return 'General';
  const lower = clean.toLowerCase();
  if (lower.includes('math')) return 'Mathematics';
  if (lower.includes('environ') || lower.includes('eco')) return 'Environmental Studies';
  if (lower.includes('ict') || lower.includes('comput')) return 'ICT';
  return clean;
};

const createDefaultState = () => ({
  coursesCompleted: 0,
  modulesCompleted: 0,
  activitiesDone: 0,
  starsEarned: 0,
  mapActivitiesDone: 0,
  practiceActivitiesDone: 0,
  averageScore: 0,
  currentStreakDays: 1,
  subjectProgress: {
    Mathematics: { percentage: 0, color: '#ef476f' },
    'Environmental Studies': { percentage: 0, color: '#06d6a0' },
    ICT: { percentage: 0, color: '#66f2ff' }
  },
  badges: BADGE_CATALOG.map((b) => ({ ...b, earned: false, earnedAt: null })),
  completedMapActivities: {}, // { [activityId]: { activityId, moduleId, moduleTitle, courseId, courseTitle, subject, stageNumber, stageRewardId, stageReward, title, score, total, earnedMarks, totalMarks, percentage, passed, attemptCount, completedAt } }
<<<<<<< Updated upstream
=======
  completedModuleExercises: {}, // { [exerciseKey]: { exerciseKey, exerciseId, courseId, courseTitle, moduleId, moduleTitle, subject, activityType, title, score, total, percentage, passed, attempts, completedAt } }
>>>>>>> Stashed changes
  completedModules: {}, // { [moduleId]: true }
  completedCourses: {}, // { [courseId or courseTitle]: true } after all five course stages pass
  recentScores: [], // Most recent scored exercises for Progress view
  recordedAttemptKeys: [] // Idempotency guard for score mounts
});

const sanitizeMapEntry = (entry = {}) => {
  const cleaned = { ...entry };
  delete cleaned.stars;
  delete cleaned.bonusStars;
  delete cleaned.tierBadge;
  return cleaned;
};

const sanitizeRecentScoreEntry = (entry = {}) => {
  const cleaned = { ...entry };
  delete cleaned.stars;
  delete cleaned.tierBadge;
  return cleaned;
};

const sanitizeCompletedMap = (rawMap = {}) => {
  const next = {};
  Object.entries(rawMap && typeof rawMap === 'object' ? rawMap : {}).forEach(([k, v]) => {
    if (v && typeof v === 'object') {
      next[k] = sanitizeMapEntry(v);
    }
  });
  return next;
};

const mergeBadges = (existingBadges = [], completedMapActivities = {}) => {
  const byId = {};
  (Array.isArray(existingBadges) ? existingBadges : []).forEach((b) => {
    if (b && b.id) {
      byId[b.id] = b;
    }
  });

  // Derive stage badges from completed Activity Map records too so older/local entries stay consistent
  const earnedFromMap = {};
  Object.entries(completedMapActivities || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;
    if (entry.stageRewardId) {
      earnedFromMap[entry.stageRewardId] = entry.completedAt || new Date().toISOString();
    } else if (Number(entry.stageNumber) >= 1 && Number(entry.stageNumber) <= 5) {
      const stageMeta = getOceanStageMeta(entry.stageNumber);
      earnedFromMap[stageMeta.rewardBadgeId] = entry.completedAt || new Date().toISOString();
    } else {
      const keyMatch = String(entryKey).match(/stage-quest-([1-5])$/);
      if (keyMatch) {
        const stageMeta = getOceanStageMeta(Number(keyMatch[1]));
        earnedFromMap[stageMeta.rewardBadgeId] = entry.completedAt || new Date().toISOString();
      }
    }
  });

  return BADGE_CATALOG.map((def) => {
    const matched = byId[def.id];
    const mapEarnedAt = earnedFromMap[def.id] || null;
    const isEarned = Boolean(matched?.earned || mapEarnedAt);
    return {
      ...def,
      earned: isEarned,
      earnedAt: isEarned ? matched?.earnedAt || mapEarnedAt : null
    };
  });
};

const readStoredProgress = (storageKey) => {
  const base = createDefaultState();
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      const { starsEarned: _s, xp: _x, coins: _c, ...restParsed } = parsed || {};
      const cleanedMap = sanitizeCompletedMap(parsed.completedMapActivities);
      return {
        ...base,
        ...restParsed,
        subjectProgress: { ...base.subjectProgress, ...(parsed.subjectProgress || {}) },
        badges: mergeBadges(parsed.badges, cleanedMap),
        completedMapActivities: cleanedMap,
<<<<<<< Updated upstream
=======
        completedModuleExercises:
          parsed.completedModuleExercises && typeof parsed.completedModuleExercises === 'object'
            ? parsed.completedModuleExercises
            : {},
>>>>>>> Stashed changes
        completedModules: parsed.completedModules || {},
        completedCourses: parsed.completedCourses || {},
        recentScores: Array.isArray(parsed.recentScores)
          ? parsed.recentScores.map(sanitizeRecentScoreEntry)
          : [],
        recordedAttemptKeys: Array.isArray(parsed.recordedAttemptKeys)
          ? parsed.recordedAttemptKeys
          : []
      };
    }
  } catch (_) {}
  return base;
};

const evaluateBadges = (badges, metrics) => {
  const { mapDone, percentage, moduleJustCompleted, stageNumber = null } = metrics;
  const nowIso = new Date().toISOString();
  const newlyUnlocked = [];

  const updated = badges.map((badge) => {
    if (badge.earned) return badge;
    let unlock = false;
    switch (badge.id) {
      case 'stage_ocean_explorer':
        unlock = percentage >= 40 && (Number(stageNumber) === 1 || (stageNumber === null && mapDone >= 1));
        break;
      case 'stage_coral_explorer':
        unlock = percentage >= 40 && Number(stageNumber) === 2;
        break;
      case 'stage_pearl_guardian':
        unlock = percentage >= 40 && Number(stageNumber) === 3;
        break;
      case 'stage_deep_sea_master':
        unlock = percentage >= 40 && Number(stageNumber) === 4;
        break;
      case 'stage_ocean_champion':
        unlock = percentage >= 40 && (Number(stageNumber) === 5 || Boolean(moduleJustCompleted));
        break;
      default:
        break;
    }
    if (unlock) {
      const earnedBadge = { ...badge, earned: true, earnedAt: nowIso };
      newlyUnlocked.push(earnedBadge);
      return earnedBadge;
    }
    return badge;
  });

  return { updatedBadges: updated, newlyUnlocked };
};

export const ProgressProvider = ({ children }) => {
  const { user } = useUser();
  const userId = resolveStudentUserId(user);
  const storageKey = `ocean_progress_${userId}`;

  const [progress, setProgress] = useState(() => readStoredProgress(storageKey));
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const loaded = readStoredProgress(storageKey);
    progressRef.current = loaded;
    setProgress(loaded);
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch (_) {}
  }, [progress, storageKey]);

  // Hydrate from backend Progress Tracking Service when reachable
  useEffect(() => {
    let active = true;
    const syncFromBackend = async () => {
      try {
        const [summary, history] = await Promise.all([
          fetchStudentProgressSummary(user).catch(() => null),
          fetchStudentActivityHistory(user, { type: 'CORE_MAP', limit: 50 }).catch(() => [])
        ]);
        if (!active || !summary) return;

        setProgress((prev) => {
          const backendBadgesById = {};
          (summary.badges || []).forEach((b) => {
            if (b?.id && b.earned) {
              backendBadgesById[b.id] = true;
            }
          });

          const mergedSubjects = { ...prev.subjectProgress };
          if (summary.subjectProgress && typeof summary.subjectProgress === 'object') {
            Object.entries(summary.subjectProgress).forEach(([subj, detail]) => {
              const existingPct = Number(mergedSubjects[subj]?.percentage || 0);
              const serverPct = Number(detail?.percentage || 0);
              mergedSubjects[subj] = {
                percentage: Math.max(existingPct, Math.round(serverPct)),
                color: detail?.color || mergedSubjects[subj]?.color || '#06d6a0'
              };
            });
          }

          const mergedMap = { ...prev.completedMapActivities };
          if (Array.isArray(history)) {
            history.forEach((rec) => {
              if (!rec?.activityId) return;
              const pct = Math.round(Number(rec.scorePercentage || 0));
              const key = String(rec.activityId);
              const prevBest = mergedMap[key];
              const levelStage =
                Number(rec.levelNumber) >= 1 && Number(rec.levelNumber) <= 5
                  ? Number(rec.levelNumber)
                  : prevBest?.stageNumber || null;
              const stageMeta = levelStage ? getOceanStageMeta(levelStage) : null;
              if (!prevBest || pct > prevBest.percentage) {
                mergedMap[key] = {
                  activityId: rec.activityId,
                  moduleId: rec.moduleId || prevBest?.moduleId || null,
                  moduleTitle: prevBest?.moduleTitle || '',
                  courseId: rec.courseId || prevBest?.courseId || null,
                  courseTitle: prevBest?.courseTitle || '',
                  subject: rec.subjectName || prevBest?.subject || '',
                  stageNumber: levelStage,
                  stageRewardId: prevBest?.stageRewardId || stageMeta?.rewardBadgeId || null,
                  stageReward: prevBest?.stageReward || stageMeta?.rewardName || null,
                  title: prevBest?.title || `Activity #${rec.activityId}`,
                  score: prevBest?.score ?? null,
                  total: prevBest?.total ?? null,
                  percentage: pct,
                  passed: pct >= 40,
                  completedAt: rec.completedAt || prevBest?.completedAt || new Date().toISOString()
                };
              }
            });
          }

          const mergedBadges = mergeBadges(prev.badges, mergedMap).map((b) =>
            backendBadgesById[b.id] && !b.earned
              ? { ...b, earned: true, earnedAt: b.earnedAt || new Date().toISOString() }
              : b
          );

          const nextState = {
            ...prev,
            coursesCompleted: Math.max(
              prev.coursesCompleted,
              Number(summary.coursesCompleted || 0),
              Object.keys(prev.completedCourses || {}).length
            ),
            modulesCompleted: Math.max(prev.modulesCompleted, Number(summary.modulesCompleted || 0)),
            activitiesDone: Math.max(prev.activitiesDone, Number(summary.activitiesDone || 0)),
            starsEarned: Math.max(prev.starsEarned || 0, Number(summary.starsEarned || 0)),
            mapActivitiesDone: Math.max(prev.mapActivitiesDone, Number(summary.mapActivitiesDone || 0)),
            practiceActivitiesDone: Math.max(
              prev.practiceActivitiesDone,
              Number(summary.practiceActivitiesDone || 0)
            ),
            averageScore: prev.averageScore || Number(summary.averageScore || 0),
            currentStreakDays: Math.max(prev.currentStreakDays, Number(summary.currentStreakDays || 1)),
            subjectProgress: mergedSubjects,
            badges: mergedBadges,
            completedMapActivities: mergedMap
          };
          progressRef.current = nextState;
          return nextState;
        });
      } catch (_) {}
    };

    syncFromBackend();
    return () => {
      active = false;
    };
  }, [user]);

  const recordMapActivityResult = useCallback(
    ({
      attemptKey,
      activityId,
      stageActivityKey = null,
      stageNumber = null,
      isBuiltInStage = false,
      activityTitle = 'Module Activity',
      courseId = null,
      courseTitle = '',
      moduleId = null,
      moduleTitle = '',
      subjectName = 'General',
      score = 0,
      total = 0,
      earnedMarks = null,
      totalMarks = null,
      percentage = null,
      levelNumber = 1,
      totalLevels = 1,
      timeSpentMins = 2,
      skipBackendSync = false
    }) => {
      const prev = progressRef.current;
      const pct =
        percentage !== null && percentage !== undefined
          ? Math.max(0, Math.min(100, Math.round(Number(percentage))))
          : total > 0
            ? Math.round((score / total) * 100)
            : 0;

      const resolvedStageNum =
        Number(stageNumber) >= 1 && Number(stageNumber) <= 5
          ? Number(stageNumber)
          : Number(levelNumber) >= 1 && Number(levelNumber) <= 5
            ? Number(levelNumber)
            : 1;
      const stageMeta = getOceanStageMeta(resolvedStageNum);
      const passed = pct >= 40;

      if (attemptKey && prev.recordedAttemptKeys.includes(attemptKey)) {
        return {
          alreadyRecorded: true,
          passed,
          stageMeta,
          newlyUnlockedBadges: []
        };
      }

      const actKey = stageActivityKey
        ? String(stageActivityKey)
        : activityId
          ? String(activityId)
          : `mod-${moduleId || 'general'}-stage-quest-${resolvedStageNum}`;
      const existingEntry = prev.completedMapActivities?.[actKey];
      const wasPreviouslyPassed = Boolean(existingEntry && existingEntry.percentage >= 40);

      const nextMapDone = prev.mapActivitiesDone + (!wasPreviouslyPassed && passed && !isBuiltInStage ? 1 : 0);
      const nextActivitiesDone = prev.activitiesDone + (!wasPreviouslyPassed && passed ? 1 : 0);
      const normSubject = normalizeSubjectKey(subjectName || courseTitle || 'General');

      const nextCompletedMap = {
        ...(prev.completedMapActivities || {}),
        [actKey]: {
          activityId: activityId || actKey,
          moduleId: moduleId ?? existingEntry?.moduleId ?? null,
          moduleTitle: moduleTitle || existingEntry?.moduleTitle || '',
          courseId: courseId ?? existingEntry?.courseId ?? null,
          courseTitle: courseTitle || existingEntry?.courseTitle || '',
          subject: normSubject,
          stageNumber: resolvedStageNum,
          stageRewardId: stageMeta.rewardBadgeId,
          stageReward: stageMeta.rewardName,
          title: activityTitle,
          score: existingEntry ? Math.max(existingEntry.score || 0, score) : score,
          total,
          earnedMarks: earnedMarks ?? score,
          totalMarks: totalMarks ?? total,
          percentage: existingEntry ? Math.max(existingEntry.percentage, pct) : pct,
          passed: wasPreviouslyPassed || passed,
          attemptCount: (existingEntry?.attemptCount || 0) + 1,
          completedAt: new Date().toISOString()
        }
      };

      // Check if all uploaded creator activities for this module are now passed
      let moduleJustCompleted = false;
      const nextCompletedModules = { ...(prev.completedModules || {}) };
      if (moduleId && totalLevels > 0 && passed) {
        const passedInModule = Object.values(nextCompletedMap).filter(
          (entry) => String(entry.moduleId) === String(moduleId) && entry.percentage >= 40
        ).length;
        if (passedInModule >= Number(totalLevels) && !nextCompletedModules[String(moduleId)]) {
          nextCompletedModules[String(moduleId)] = true;
          moduleJustCompleted = true;
        }
      }

      // Course completion is tied to the course-level five-stage map. A
      // module-scoped map can still update module progress, but it must not
      // complete the whole course by itself.
      const courseScopeKey = courseId
        ? String(courseId)
        : String(courseTitle || '').trim().toLowerCase();
      const isCourseMapAttempt = Boolean(!moduleId && courseScopeKey);
      const courseStageProgress = isCourseMapAttempt
        ? getCourseStageProgress({
          completedMap: nextCompletedMap,
          courseId,
          courseTitle
        })
        : [];
      const nextCompletedCourses = { ...(prev.completedCourses || {}) };
      const courseJustCompleted = Boolean(
        isCourseMapAttempt &&
        courseStageProgress.length >= 5 &&
        !nextCompletedCourses[courseScopeKey]
      );
      if (courseJustCompleted) {
        nextCompletedCourses[courseScopeKey] = true;
      }

      // Subject mastery boost
      const nextSubjectProgress = { ...(prev.subjectProgress || {}) };
      if (!nextSubjectProgress[normSubject]) {
        const idx = Object.keys(nextSubjectProgress).length;
        nextSubjectProgress[normSubject] = {
          percentage: 0,
          color: SUBJECT_COLOR_POOL[idx % SUBJECT_COLOR_POOL.length]
        };
      }
      if (passed && (!existingEntry || pct > existingEntry.percentage)) {
        const pctBoost = pct >= 80 ? 12 : pct >= 60 ? 8 : 5;
        nextSubjectProgress[normSubject] = {
          ...nextSubjectProgress[normSubject],
          percentage: Math.min(100, Number(nextSubjectProgress[normSubject].percentage || 0) + pctBoost)
        };
      }

      const recentEntry = {
        id: attemptKey || `map-${actKey}-${Date.now()}`,
        source: 'ACTIVITY_MAP',
        activityId,
        activityTitle,
        moduleId,
        moduleTitle,
        courseTitle,
        subject: normSubject,
        stageNumber: resolvedStageNum,
        stageRewardId: stageMeta.rewardBadgeId,
        stageReward: stageMeta.rewardName,
        score,
        total,
        earnedMarks: earnedMarks ?? score,
        totalMarks: totalMarks ?? total,
        percentage: pct,
        passed,
        completedAt: new Date().toISOString()
      };
      const nextRecentScores = [recentEntry, ...(prev.recentScores || [])].slice(0, 25);
      const validAvgScores = Object.values(nextCompletedMap)
        .map((e) => Number(e.percentage))
        .filter((n) => !Number.isNaN(n));
      const nextAverage =
        validAvgScores.length > 0
          ? Math.round(validAvgScores.reduce((a, b) => a + b, 0) / validAvgScores.length)
          : pct;

      const { updatedBadges, newlyUnlocked } = evaluateBadges(mergeBadges(prev.badges, nextCompletedMap), {
        mapDone: nextMapDone,
        percentage: pct,
        moduleJustCompleted,
        stageNumber: resolvedStageNum
      });

      const nextKeys = attemptKey
        ? [...(prev.recordedAttemptKeys || []).slice(-40), attemptKey]
        : prev.recordedAttemptKeys;

      const nextState = {
        ...prev,
        activitiesDone: nextActivitiesDone,
        mapActivitiesDone: nextMapDone,
        coursesCompleted: Math.max(
          Number(prev.coursesCompleted || 0) + (courseJustCompleted ? 1 : 0),
          Object.keys(nextCompletedCourses).length
        ),
        modulesCompleted: prev.modulesCompleted + (moduleJustCompleted ? 1 : 0),
        averageScore: nextAverage,
        subjectProgress: nextSubjectProgress,
        badges: updatedBadges,
        completedMapActivities: nextCompletedMap,
        completedModules: nextCompletedModules,
        completedCourses: nextCompletedCourses,
        recentScores: nextRecentScores,
        recordedAttemptKeys: nextKeys
      };

      progressRef.current = nextState;
      setProgress(nextState);

      if (!skipBackendSync && !isBuiltInStage && (moduleId || courseId)) {
        submitMapLevelComplete(user, {
          courseId: courseId || 1,
          moduleId: moduleId || 1,
          levelNumber: levelNumber || resolvedStageNum || 1,
          isBossLevel:
            moduleJustCompleted ||
            resolvedStageNum === 5 ||
            (totalLevels > 0 && Number(levelNumber) >= Number(totalLevels)),
          totalLevels: Math.max(1, Number(totalLevels || 1)),
          subjectName: normSubject,
          scorePercentage: pct,
          timeSpentMins
        }).catch(() => {});
      }

      if (!isBuiltInStage) {
        notifyActivityCompletedForRecommendations(user, {
          activityId,
          moduleId,
          courseId,
          subjectName: normSubject,
          scorePercentage: pct,
          source: 'CORE_MAP'
        }).catch(() => {});
      }

      return {
        alreadyRecorded: false,
        passed,
        stageMeta,
        newlyUnlockedBadges: newlyUnlocked,
        courseCompleted: courseJustCompleted,
        courseStagesCompleted: courseStageProgress.length
      };
    },
    [user]
  );

  const recordPracticeResult = useCallback(
    ({
      attemptKey,
      activityId = null,
<<<<<<< Updated upstream
      activityTitle = 'AI Practice Activity',
      subjectName = 'General',
      moduleTitle = '',
=======
      exerciseId = null,
      activityType = '',
      activityTitle = 'AI Practice Activity',
      subjectName = 'General',
      moduleId = null,
      moduleTitle = '',
      courseId = null,
>>>>>>> Stashed changes
      courseTitle = '',
      score = 0,
      total = 0,
      percentage = null,
      timeSpentMins = 2,
      skipBackendSync = false
    }) => {
      const prev = progressRef.current;
      if (attemptKey && prev.recordedAttemptKeys.includes(attemptKey)) {
        return { alreadyRecorded: true, newlyUnlockedBadges: [] };
      }

      const pct =
        percentage !== null && percentage !== undefined
          ? Math.round(Number(percentage))
          : total > 0
            ? Math.round((score / total) * 100)
            : 0;
      const normSubject = normalizeSubjectKey(subjectName || courseTitle || 'General');

      const nextSubjectProgress = { ...(prev.subjectProgress || {}) };
      if (!nextSubjectProgress[normSubject]) {
        const idx = Object.keys(nextSubjectProgress).length;
        nextSubjectProgress[normSubject] = {
          percentage: 0,
          color: SUBJECT_COLOR_POOL[idx % SUBJECT_COLOR_POOL.length]
        };
      }
      if (pct >= 40) {
        nextSubjectProgress[normSubject] = {
          ...nextSubjectProgress[normSubject],
          percentage: Math.min(100, Number(nextSubjectProgress[normSubject].percentage || 0) + 3)
        };
      }

<<<<<<< Updated upstream
=======
      const completedAtIso = new Date().toISOString();
>>>>>>> Stashed changes
      const nextRecentScores = [
        {
          id: attemptKey || `practice-${Date.now()}`,
          source: 'AI_PRACTICE',
          activityId,
<<<<<<< Updated upstream
          activityTitle,
          moduleTitle,
=======
          exerciseId,
          activityType,
          activityTitle,
          moduleId,
          moduleTitle,
          courseId,
>>>>>>> Stashed changes
          courseTitle,
          subject: normSubject,
          score,
          total,
          percentage: pct,
          passed: pct >= 40,
<<<<<<< Updated upstream
          completedAt: new Date().toISOString()
=======
          completedAt: completedAtIso
>>>>>>> Stashed changes
        },
        ...(prev.recentScores || [])
      ].slice(0, 25);

<<<<<<< Updated upstream
=======
      const nextCompletedModuleExercises = { ...prev.completedModuleExercises };
      const modScope = moduleId
        ? `mod-${moduleId}`
        : String(moduleTitle || '').trim().toLowerCase() || 'general';
      const exPart = exerciseId
        ? String(exerciseId)
        : activityId
          ? `act-${activityId}`
          : String(activityType || activityTitle || 'exercise').trim().toLowerCase();
      const exerciseKey = `${modScope}::${exPart}`;
      const existingExercise = nextCompletedModuleExercises[exerciseKey];

      nextCompletedModuleExercises[exerciseKey] = {
        exerciseKey,
        exerciseId: exerciseId || existingExercise?.exerciseId || null,
        activityId: activityId || existingExercise?.activityId || null,
        courseId: courseId ?? existingExercise?.courseId ?? null,
        courseTitle: courseTitle || existingExercise?.courseTitle || '',
        moduleId: moduleId ?? existingExercise?.moduleId ?? null,
        moduleTitle: moduleTitle || existingExercise?.moduleTitle || '',
        subject: normSubject,
        activityType: activityType || existingExercise?.activityType || 'Practice',
        title: activityTitle || existingExercise?.title || 'Module Exercise',
        score: existingExercise ? Math.max(Number(existingExercise.score || 0), score) : score,
        total: total || existingExercise?.total || 0,
        percentage: existingExercise ? Math.max(Number(existingExercise.percentage || 0), pct) : pct,
        passed: Boolean(existingExercise?.passed || pct >= 40),
        attempts: (existingExercise?.attempts || 0) + 1,
        completedAt: completedAtIso
      };

>>>>>>> Stashed changes
      const nextState = {
        ...prev,
        activitiesDone: prev.activitiesDone + 1,
        practiceActivitiesDone: (prev.practiceActivitiesDone || 0) + 1,
        subjectProgress: nextSubjectProgress,
        badges: mergeBadges(prev.badges, prev.completedMapActivities),
<<<<<<< Updated upstream
=======
        completedModuleExercises: nextCompletedModuleExercises,
>>>>>>> Stashed changes
        recentScores: nextRecentScores,
        recordedAttemptKeys: attemptKey
          ? [...(prev.recordedAttemptKeys || []).slice(-40), attemptKey]
          : prev.recordedAttemptKeys
      };

      progressRef.current = nextState;
      setProgress(nextState);

      if (!skipBackendSync) {
        submitPracticeActivityProgress(user, {
          activityId: activityId || Date.now(),
          subjectName: normSubject,
          scorePercentage: pct,
          starsEarned: 0,
          timeSpentMins
        }).catch(() => {});
      }

      notifyActivityCompletedForRecommendations(user, {
        activityId,
        subjectName: normSubject,
        scorePercentage: pct,
        source: 'AI_PRACTICE'
      }).catch(() => {});

      return { alreadyRecorded: false, newlyUnlockedBadges: [] };
    },
    [user]
  );

  const incrementActivities = () => {
    setProgress((prev) => ({ ...prev, activitiesDone: prev.activitiesDone + 1 }));
  };

  const incrementCourses = () => {
    setProgress((prev) => ({ ...prev, coursesCompleted: prev.coursesCompleted + 1 }));
  };

  const incrementModules = () => {
    setProgress((prev) => ({ ...prev, modulesCompleted: prev.modulesCompleted + 1 }));
  };

  const updateSubjectProgress = (subject, amount) => {
    const normSubject = normalizeSubjectKey(subject);
    setProgress((prev) => {
      const nextSubjectProgress = { ...(prev.subjectProgress || {}) };
      if (!nextSubjectProgress[normSubject]) {
        const idx = Object.keys(nextSubjectProgress).length;
        nextSubjectProgress[normSubject] = {
          percentage: 0,
          color: SUBJECT_COLOR_POOL[idx % SUBJECT_COLOR_POOL.length]
        };
      }
      nextSubjectProgress[normSubject] = {
        ...nextSubjectProgress[normSubject],
        percentage: Math.min(100, Number(nextSubjectProgress[normSubject].percentage || 0) + amount)
      };
      return { ...prev, subjectProgress: nextSubjectProgress };
    });
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        recordMapActivityResult,
        recordPracticeResult,
        incrementActivities,
        incrementCourses,
        incrementModules,
        updateSubjectProgress
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};
