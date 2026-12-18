import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useProgress } from '../../../context/ProgressContext';
import { useUser } from '../../../context/UserContext';
import { useOceanAudio } from '../../../context/AudioContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchPublishedCourses, fetchCourseModules } from '../../../services/CourseService';
import {
  fetchStudentEnrollments,
  getCourseEnrollmentInfo
} from '../../../services/EnrollmentService';
import { fetchStudentCourseProgress } from '../../../services/ProgressService';
<<<<<<< Updated upstream
import {
  OCEAN_STAGES,
  getCourseStageProgress,
  getCourseStageSummary,
  getOceanStageMeta
=======
import aiService, { getQuestionTypeMeta, normalizeActivityEnum } from '../../../services/AIService';
import {
  OCEAN_STAGES,
  getCourseStageProgress,
  getCourseStageSummary
>>>>>>> Stashed changes
} from '../activity-map/oceanStages';
import './Progress.css';

const ACTIVE_ENROLLMENT_STATUSES = new Set([
  'ACTIVE',
  'ACCEPTED',
  'APPROVED',
  'COMPLETED'
]);

<<<<<<< Updated upstream
const normalizeCourseTitle = (value = '') => String(value || '').trim().toLowerCase();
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

const getSubjectTheme = (subject = '', index = 0) => {
  const key = String(subject || '').trim().toLowerCase();
  if (SUBJECT_THEMES[key]) return SUBJECT_THEMES[key];
  if (key.includes('math')) return SUBJECT_THEMES.mathematics;
  if (key.includes('science') || key.includes('environ')) return SUBJECT_THEMES.science;
  if (key.includes('english')) return SUBJECT_THEMES.english;
  if (key.includes('ict') || key.includes('comput')) return SUBJECT_THEMES.ict;
  return {
    tone: FALLBACK_TONES[index % FALLBACK_TONES.length],
    icon: 'twemoji:books'
  };
};

const normalizeText = (value = '') => String(value || '').trim().toLowerCase();
>>>>>>> Stashed changes

const getCourseId = (course = {}) => course.courseId ?? course.id ?? null;

const getCourseTitle = (course = {}) =>
  String(course.title || course.name || course.courseTitle || '').trim();

const getCourseMatchIndex = (courses, candidate) => {
  const candidateId = getCourseId(candidate);
<<<<<<< Updated upstream
  const candidateTitle = normalizeCourseTitle(getCourseTitle(candidate));
=======
  const candidateTitle = normalizeText(getCourseTitle(candidate));
>>>>>>> Stashed changes

  return courses.findIndex((course) => {
    const courseId = getCourseId(course);
    const sameId =
      candidateId !== null &&
      candidateId !== undefined &&
      String(candidateId) !== '' &&
      courseId !== null &&
      courseId !== undefined &&
      String(courseId) === String(candidateId);

    const sameTitle =
<<<<<<< Updated upstream
      candidateTitle && candidateTitle === normalizeCourseTitle(getCourseTitle(course));
=======
      candidateTitle && candidateTitle === normalizeText(getCourseTitle(course));
>>>>>>> Stashed changes

    return Boolean(sameId || sameTitle);
  });
};

/**
<<<<<<< Updated upstream
 * Build the course list used by the progress page. Active enrollments are the
 * primary source; locally recorded Activity Map results keep a course visible
 * while service data is being refreshed.
=======
 * Build the active course list for the progress page.
>>>>>>> Stashed changes
 */
const buildCourseCandidates = ({
  enrollments = [],
  courses = [],
  user,
  completedMap = {}
}) => {
  const publishedCourses = Array.isArray(courses) ? courses : [];
  const candidates = [];

  const addCandidate = (candidate = {}) => {
    const courseId = getCourseId(candidate);
    const title = getCourseTitle(candidate);

    if (
      (courseId === null || courseId === undefined || String(courseId) === '') &&
      !title
    ) {
      return;
    }

    const normalized = {
      ...candidate,
      id: courseId || candidate.id || title,
      courseId: courseId || null,
      title: title || 'Untitled Course',
      subject: candidate.subject || candidate.subjectName || 'General',
      image: candidate.image || 'twemoji:books',
      thumbnailUrl: candidate.thumbnailUrl || candidate.thumbnail || null
    };

    const existingIndex = getCourseMatchIndex(candidates, normalized);

    if (existingIndex === -1) {
      candidates.push(normalized);
    } else {
      candidates[existingIndex] = {
        ...candidates[existingIndex],
        ...normalized
      };
    }
  };

  (Array.isArray(enrollments) ? enrollments : [])
    .filter((enrollment) =>
      ACTIVE_ENROLLMENT_STATUSES.has(String(enrollment?.status || '').toUpperCase())
    )
    .forEach((enrollment) => {
      const matchingCourse = publishedCourses.find((course) => {
        const courseId = getCourseId(course);
        const sameId =
          courseId &&
          enrollment.courseId &&
          String(courseId) === String(enrollment.courseId);
<<<<<<< Updated upstream
        const courseTitle = normalizeCourseTitle(getCourseTitle(course));
        const sameTitle =
          courseTitle &&
          courseTitle === normalizeCourseTitle(enrollment.courseTitle);
=======
        const courseTitle = normalizeText(getCourseTitle(course));
        const sameTitle =
          courseTitle &&
          courseTitle === normalizeText(enrollment.courseTitle);
>>>>>>> Stashed changes

        return Boolean(sameId || sameTitle);
      });

      addCandidate({
        ...matchingCourse,
        ...enrollment,
        courseId: enrollment.courseId || getCourseId(matchingCourse),
        title: enrollment.courseTitle || getCourseTitle(matchingCourse),
        subject: enrollment.subjectName || matchingCourse?.subject || 'General',
        enrollmentStatus: enrollment.status
      });
    });

<<<<<<< Updated upstream
  // Keep locally completed Activity Map courses visible during service delays.
=======
>>>>>>> Stashed changes
  Object.values(completedMap || {}).forEach((entry) => {
    if (!entry?.courseId && !entry?.courseTitle) return;

    const matchingCourse = publishedCourses.find((course) => {
      if (entry.courseId && getCourseId(course)) {
        return String(getCourseId(course)) === String(entry.courseId);
      }

<<<<<<< Updated upstream
      return (
        normalizeCourseTitle(getCourseTitle(course)) ===
        normalizeCourseTitle(entry.courseTitle)
      );
=======
      return normalizeText(getCourseTitle(course)) === normalizeText(entry.courseTitle);
>>>>>>> Stashed changes
    });

    addCandidate({
      ...matchingCourse,
      courseId: entry.courseId || getCourseId(matchingCourse),
      title: entry.courseTitle || getCourseTitle(matchingCourse),
      subject: entry.subject || matchingCourse?.subject || 'General',
      enrollmentStatus: 'IN_PROGRESS'
    });
  });

<<<<<<< Updated upstream
  // A profile may contain courses before the Enrollment Service responds.
=======
>>>>>>> Stashed changes
  if (candidates.length === 0 && Array.isArray(user?.courses)) {
    user.courses.forEach((course) =>
      addCandidate({ ...course, enrollmentStatus: 'IN_PROGRESS' })
    );
  }

  return candidates;
};

const getStageNumber = (entryKey, entry = {}) => {
  const stageNumber = Number(entry.stageNumber);

  if (stageNumber >= 1 && stageNumber <= OCEAN_STAGES.length) {
    return stageNumber;
  }

  if (entry.stageRewardId) {
    const matchingStage = OCEAN_STAGES.find(
      (stage) => stage.rewardBadgeId === entry.stageRewardId
    );
    if (matchingStage) return matchingStage.stageNumber;
  }

  const keyMatch = String(entryKey).match(/stage-quest-([1-5])$/);
  return keyMatch ? Number(keyMatch[1]) : null;
};

const getEarnedStageEntries = ({
  completedMap = {},
  courseId,
  courseTitle,
  moduleIds = []
}) => {
  const targetCourseId =
    courseId === null || courseId === undefined ? '' : String(courseId);
<<<<<<< Updated upstream
  const targetCourseTitle = normalizeCourseTitle(courseTitle);
=======
  const targetCourseTitle = normalizeText(courseTitle);
>>>>>>> Stashed changes
  const targetModuleIds = new Set(
    (Array.isArray(moduleIds) ? moduleIds : []).map((id) => String(id))
  );
  const stageEntries = {};

  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;

    const entryCourseId =
      entry.courseId === null || entry.courseId === undefined
        ? ''
        : String(entry.courseId);
<<<<<<< Updated upstream
    const entryCourseTitle = normalizeCourseTitle(entry.courseTitle);
=======
    const entryCourseTitle = normalizeText(entry.courseTitle);
>>>>>>> Stashed changes
    const entryModuleId =
      entry.moduleId === null || entry.moduleId === undefined
        ? ''
        : String(entry.moduleId);
    const keyCourseMatch = String(entryKey).match(/^course-(.+)-stage-quest-[1-5]$/);

    let belongsToCourse = false;

    if (targetCourseId) {
      belongsToCourse = entryCourseId
        ? entryCourseId === targetCourseId
        : Boolean(keyCourseMatch && keyCourseMatch[1] === targetCourseId);
    }

    if (
      !belongsToCourse &&
      targetCourseTitle &&
      entryCourseTitle &&
      (!targetCourseId || !entryCourseId)
    ) {
      belongsToCourse = targetCourseTitle === entryCourseTitle;
    }

    if (!belongsToCourse && targetModuleIds.size && entryModuleId && !entryCourseId) {
      belongsToCourse = targetModuleIds.has(entryModuleId);
    }

    if (!targetCourseId && !targetCourseTitle && !targetModuleIds.size) {
      belongsToCourse = true;
    }

    if (!belongsToCourse) return;

    const stageNumber = getStageNumber(entryKey, entry);
    if (!stageNumber) return;

    const previous = stageEntries[stageNumber];
    if (!previous || Number(entry.percentage || 0) > Number(previous.percentage || 0)) {
      stageEntries[stageNumber] = entry;
    }
  });

  return stageEntries;
};

<<<<<<< Updated upstream
=======
/**
 * Match a recorded exercise entry to a specific module within a course.
 */
const entryMatchesModule = (entry, { moduleId, moduleTitle, courseId, courseTitle }) => {
  if (!entry) return false;
  const targetModId = moduleId !== null && moduleId !== undefined ? String(moduleId) : '';
  const entryModId = entry.moduleId !== null && entry.moduleId !== undefined ? String(entry.moduleId) : '';

  if (targetModId && entryModId) {
    return targetModId === entryModId;
  }

  const targetModName = normalizeText(moduleTitle);
  const entryModName = normalizeText(entry.moduleTitle);
  if (!targetModName || !entryModName || targetModName !== entryModName) {
    return false;
  }

  const targetCourseId = courseId !== null && courseId !== undefined ? String(courseId) : '';
  const entryCourseId = entry.courseId !== null && entry.courseId !== undefined ? String(entry.courseId) : '';
  if (targetCourseId && entryCourseId) {
    return targetCourseId === entryCourseId;
  }

  const targetCourseName = normalizeText(courseTitle);
  const entryCourseName = normalizeText(entry.courseTitle);
  if (targetCourseName && entryCourseName) {
    return targetCourseName === entryCourseName;
  }

  return true;
};

/**
 * Collect deduplicated completed exercises for a single module from all progress sources.
 */
const collectDoneExercisesForModule = ({
  moduleId,
  moduleTitle,
  courseId,
  courseTitle,
  completedModuleExercises = {},
  recentScores = [],
  completedMap = {}
}) => {
  const byKey = new Map();

  const upsertDone = (key, record) => {
    const prev = byKey.get(key);
    if (!prev || Number(record.percentage || 0) > Number(prev.percentage || 0)) {
      byKey.set(key, record);
    }
  };

  // 1. Dedicated persistent module exercise records
  Object.values(completedModuleExercises || {}).forEach((entry) => {
    if (!entryMatchesModule(entry, { moduleId, moduleTitle, courseId, courseTitle })) return;
    const rawType = entry.activityType || entry.title || 'Practice';
    const normType = normalizeActivityEnum(rawType);
    const meta = getQuestionTypeMeta(normType);
    const dedupeKey = entry.exerciseId
      ? `ex-${entry.exerciseId}`
      : `type-${normType}-${normalizeText(entry.title)}`;
    upsertDone(dedupeKey, {
      key: dedupeKey,
      label: meta.shortLabel || 'Exercise',
      icon: meta.icon || 'twemoji:sparkles',
      color: meta.color || '#06d6a0',
      percentage: Math.round(Number(entry.percentage || 0)),
      passed: Boolean(entry.passed || Number(entry.percentage || 0) >= 40)
    });
  });

  // 2. Retroactive AI practice scores stored in recentScores
  (Array.isArray(recentScores) ? recentScores : []).forEach((entry) => {
    if (!entry || entry.source !== 'AI_PRACTICE') return;
    if (!entryMatchesModule(entry, { moduleId, moduleTitle, courseId, courseTitle })) return;
    const extractedTypeMatch = String(entry.activityTitle || '').match(/\(([^)]+)\)\s*$/);
    const rawType = entry.activityType || (extractedTypeMatch ? extractedTypeMatch[1] : 'Practice');
    const normType = normalizeActivityEnum(rawType);
    const meta = getQuestionTypeMeta(normType);
    const dedupeKey = entry.exerciseId
      ? `ex-${entry.exerciseId}`
      : `type-${normType}-${normalizeText(entry.activityTitle)}`;
    upsertDone(dedupeKey, {
      key: dedupeKey,
      label: meta.shortLabel || 'Practice',
      icon: meta.icon || 'twemoji:sparkles',
      color: meta.color || '#06d6a0',
      percentage: Math.round(Number(entry.percentage || 0)),
      passed: Boolean(entry.passed || Number(entry.percentage || 0) >= 40)
    });
  });

  // 3. Module-scoped creator exercises completed via map
  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;
    if (!entry.moduleId || String(entry.moduleId) !== String(moduleId)) return;
    const dedupeKey = `map-${entry.activityId || entryKey}`;
    upsertDone(dedupeKey, {
      key: dedupeKey,
      label: entry.title || 'Exercise',
      icon: 'twemoji:check-mark-button',
      color: '#48cae4',
      percentage: Math.round(Number(entry.percentage || 0)),
      passed: true
    });
  });

  return Array.from(byKey.values());
};

>>>>>>> Stashed changes
const Progress = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { progress } = useProgress();
  const { triggerMascotVoice } = useOceanAudio();

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [courseRows, setCourseRows] = useState([]);
  const [courseRowsLoading, setCourseRowsLoading] = useState(true);

<<<<<<< Updated upstream
  const completedMap = progress?.completedMapActivities || {};
  const badges = progress?.badges || [];
  const earnedBadgesCount = badges.filter((badge) => badge.earned).length;

  const completedMapEntries = Object.values(completedMap);
  const mapStagesCleared = Math.max(
    Number(progress?.mapActivitiesDone || 0),
    completedMapEntries.filter(
      (entry) => entry && (entry.passed || Number(entry.percentage || 0) >= 40)
    ).length
=======
  const completedMap = useMemo(
    () => progress?.completedMapActivities || {},
    [progress?.completedMapActivities]
>>>>>>> Stashed changes
  );

  useEffect(() => {
    let active = true;

    const loadProgressCourses = async () => {
      setCourseRowsLoading(true);

      try {
        const [courseList, enrollmentList] = await Promise.all([
          fetchPublishedCourses().catch(() => []),
          fetchStudentEnrollments(user).catch(() => [])
        ]);

        if (!active) return;

        const safeCourses = Array.isArray(courseList) ? courseList : [];
        const safeEnrollments = Array.isArray(enrollmentList) ? enrollmentList : [];

        setCourses(safeCourses);
        setEnrollments(safeEnrollments);

        const candidates = buildCourseCandidates({
          enrollments: safeEnrollments,
          courses: safeCourses,
          user,
          completedMap
        });

        const rows = await Promise.all(
          candidates.map(async (course) => {
            const courseId = getCourseId(course);
            const numericCourseId = Number(courseId);
            const hasServiceCourseId =
              Number.isFinite(numericCourseId) && numericCourseId > 0;

            const [courseProgress, modules] = await Promise.all([
              fetchStudentCourseProgress(
                hasServiceCourseId ? numericCourseId : null,
                user
              ).catch(() => null),
              hasServiceCourseId
                ? fetchCourseModules(numericCourseId).catch(() => [])
                : Promise.resolve([])
            ]);

<<<<<<< Updated upstream
            return {
              ...course,
              backendProgress: courseProgress,
              moduleIds: (Array.isArray(modules) ? modules : [])
                .map((module) => module.moduleId || module.id)
                .filter(Boolean)
=======
            const safeModules = Array.isArray(modules) ? modules : [];
            const moduleActivitySummary = safeModules.length > 0
              ? await aiService
                  .fetchModuleActivitySummary(safeModules, numericCourseId, getCourseTitle(course))
                  .catch(() => ({}))
              : {};

            const enrichedModules = safeModules.map((mod) => {
              const mId = mod.moduleId || mod.id;
              const summary = moduleActivitySummary[mId] || { count: 0, creatorCount: 0, types: [] };
              const availableExercisesCount = Number(summary.count || 0) + Number(summary.creatorCount || 0);
              return {
                ...mod,
                moduleId: mId,
                availableExercisesCount,
                exerciseTypes: summary.types || []
              };
            });

            return {
              ...course,
              backendProgress: courseProgress,
              modules: enrichedModules,
              moduleIds: enrichedModules.map((m) => m.moduleId).filter(Boolean)
>>>>>>> Stashed changes
            };
          })
        );

        if (active) setCourseRows(rows);
      } catch (error) {
        console.error('Failed to load progress courses:', error);
        if (active) setCourseRows([]);
      } finally {
        if (active) setCourseRowsLoading(false);
      }
    };

    loadProgressCourses();
    window.addEventListener('focus', loadProgressCourses);
<<<<<<< Updated upstream
    window.addEventListener('enrollmentsUpdated', loadProgressCourses);

    return () => {
      active = false;
      window.removeEventListener('focus', loadProgressCourses);
      window.removeEventListener('enrollmentsUpdated', loadProgressCourses);
    };
  }, [user, progress?.completedMapActivities]);

  useEffect(() => {
    triggerMascotVoice(
      "Let's look at your amazing progress and unlocked batches! Keep swimming forward!"
    );
  }, [triggerMascotVoice]);

  const roadmapCourses = useMemo(
    () =>
      courses.filter((course) => {
        const { state } = getCourseEnrollmentInfo(enrollments, course);
        if (state === 'ACCEPTED' || state === 'COMPLETED') return true;

        const summary = getCourseStageSummary({
          courseId: course.courseId || course.id,
          courseTitle: course.title,
          completedMap
        });

        return summary.stagesCompleted > 0;
      }),
    [courses, enrollments, completedMap]
  );

  const completedCoursesCount = Math.max(
    Number(progress?.coursesCompleted || 0),
    Object.keys(progress?.completedCourses || {}).length,
    roadmapCourses.filter((course) => {
=======
    window.addEventListener('storage', loadProgressCourses);
    window.addEventListener('enrollmentsUpdated', loadProgressCourses);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = (event) => {
          if (
            !event.data ||
            event.data.type === 'ENROLLMENTS_UPDATED' ||
            event.data.type === 'MODULES_UPDATED' ||
            event.data.type === 'STUDENT_PRACTICE_UPDATED'
          ) {
            loadProgressCourses();
          }
        };
      }
    } catch {
      // BroadcastChannel unavailable
    }

    return () => {
      active = false;
      window.removeEventListener('focus', loadProgressCourses);
      window.removeEventListener('storage', loadProgressCourses);
      window.removeEventListener('enrollmentsUpdated', loadProgressCourses);
      if (channel) channel.close();
    };
  }, [user, completedMap]);

  useEffect(() => {
    triggerMascotVoice(
      "Let's look at your amazing progress and module exercises! Keep swimming forward!"
    );
  }, [triggerMascotVoice]);

  const completedCoursesCount = useMemo(() => {
    const fromCourses = courses.filter((course) => {
>>>>>>> Stashed changes
      const { state } = getCourseEnrollmentInfo(enrollments, course);
      const summary = getCourseStageSummary({
        courseId: course.courseId || course.id,
        courseTitle: course.title,
        completedMap
      });
      return state === 'COMPLETED' || summary.isCourseCompleted;
<<<<<<< Updated upstream
    }).length
  );

  const recentScores = useMemo(() => {
    if (Array.isArray(progress?.recentScores) && progress.recentScores.length > 0) {
      return progress.recentScores.slice(0, 8);
    }

    return completedMapEntries
      .slice()
      .sort(
        (a, b) =>
          new Date(b.completedAt || 0).getTime() -
          new Date(a.completedAt || 0).getTime()
      )
      .slice(0, 8);
  }, [progress?.recentScores, completedMap]);

  const courseCards = useMemo(
    () =>
      courseRows.map((course) => {
        const moduleIds = course.moduleIds || [];
        const completedStages = getCourseStageProgress({
          completedMap,
          courseId: getCourseId(course),
          courseTitle: getCourseTitle(course),
=======
    }).length;

    return Math.max(
      Number(progress?.coursesCompleted || 0),
      Object.keys(progress?.completedCourses || {}).length,
      fromCourses
    );
  }, [courses, enrollments, completedMap, progress?.coursesCompleted, progress?.completedCourses]);

  const courseCards = useMemo(
    () =>
      courseRows.map((course, courseIdx) => {
        const courseId = getCourseId(course);
        const courseTitle = getCourseTitle(course);
        const moduleIds = course.moduleIds || [];
        const theme = getSubjectTheme(course.subject, courseIdx);

        const completedStages = getCourseStageProgress({
          completedMap,
          courseId,
          courseTitle,
>>>>>>> Stashed changes
          moduleIds
        });
        const stageEntries = getEarnedStageEntries({
          completedMap,
<<<<<<< Updated upstream
          courseId: getCourseId(course),
          courseTitle: getCourseTitle(course),
=======
          courseId,
          courseTitle,
>>>>>>> Stashed changes
          moduleIds
        });

        const backendProgress = course.backendProgress;
        const backendPercentage = Number(backendProgress?.completionPercentage);
        const stagePercentage = Math.round(
          (completedStages.length / OCEAN_STAGES.length) * 100
        );
        const coursePercentage = Number.isFinite(backendPercentage)
          ? Math.max(
              0,
              Math.min(100, Math.max(Math.round(backendPercentage), stagePercentage))
            )
          : stagePercentage;

<<<<<<< Updated upstream
        const completedModules = Number(backendProgress?.completedModules || 0);
        const totalModules =
          moduleIds.length || Number(backendProgress?.totalModules || 0);

        return {
          ...course,
          completedStages,
          coursePercentage,
          completedModules,
          totalModules,
=======
        const moduleExerciseProgress = (course.modules || []).map((mod, modIdx) => {
          const doneExercises = collectDoneExercisesForModule({
            moduleId: mod.moduleId,
            moduleTitle: mod.title,
            courseId,
            courseTitle,
            completedModuleExercises: progress?.completedModuleExercises,
            recentScores: progress?.recentScores,
            completedMap
          });
          const doneCount = doneExercises.length;
          const totalCount = Math.max(Number(mod.availableExercisesCount || 0), doneCount);
          const pct = totalCount > 0 ? Math.min(100, Math.round((doneCount / totalCount) * 100)) : 0;
          const isStudied = Boolean(progress?.completedModules?.[String(mod.moduleId)]);

          return {
            ...mod,
            orderNumber: modIdx + 1,
            doneExercises,
            doneCount,
            totalCount,
            percentage: pct,
            isAllDone: doneCount > 0 && doneCount >= totalCount,
            isStudied
          };
        });

        const totalExercisesDone = moduleExerciseProgress.reduce(
          (sum, mod) => sum + mod.doneCount,
          0
        );
        const totalExercisesTarget = moduleExerciseProgress.reduce(
          (sum, mod) => sum + mod.totalCount,
          0
        );
        const completedModulesCount = Math.max(
          Number(backendProgress?.completedModules || 0),
          moduleExerciseProgress.filter((m) => m.doneCount > 0 || m.isStudied).length
        );
        const totalModules =
          moduleExerciseProgress.length || Number(backendProgress?.totalModules || 0);

        return {
          ...course,
          courseId,
          title: courseTitle,
          theme,
          completedStages,
          coursePercentage,
          completedModules: completedModulesCount,
          totalModules,
          moduleExerciseProgress,
          totalExercisesDone,
          totalExercisesTarget,
>>>>>>> Stashed changes
          batches: OCEAN_STAGES.map((stage) => ({
            ...stage,
            earned: completedStages.includes(stage.stageNumber),
            score: stageEntries[stage.stageNumber]?.percentage ?? null
          }))
        };
      }),
<<<<<<< Updated upstream
    [courseRows, completedMap]
  );

  const earnedCourseBatchCount = courseCards.reduce(
    (total, course) => total + course.completedStages.length,
    0
  );
  const totalCourseBatchCount = courseCards.length * OCEAN_STAGES.length;

  return (
    <div className="progress-page">
      <div className="progress-header ocean-card">
        <h2>
          My Progress &amp; Batches <AppIcon icon="twemoji:trophy" />
        </h2>
        <p>
          Complete your module slides and exercises, then clear all 5 Activity Map stages to earn
          every batch and complete a course!
        </p>

        <div className="completion-flow-steps">
          <span className="flow-step">
            <AppIcon icon="twemoji:books" /> 1. Module Exercises
          </span>
          <span className="flow-arrow">&rarr;</span>
          <span className="flow-step">
            <AppIcon icon="twemoji:world-map" /> 2. 5-Stage Activity Map
          </span>
          <span className="flow-arrow">&rarr;</span>
          <span className="flow-step is-goal">
            <AppIcon icon="twemoji:graduation-cap" /> 3. Course Completed &amp; 5 Batches
          </span>
        </div>
      </div>

      <div className="progress-stats-row">
        <div className="stat-card ocean-card">
          <AppIcon icon="twemoji:graduation-cap" className="stat-icon" />
          <div className="stat-info">
            <h4>Courses Completed</h4>
            <p>{completedCoursesCount}</p>
          </div>
        </div>

        <div className="stat-card ocean-card">
          <AppIcon icon="twemoji:world-map" className="stat-icon" />
          <div className="stat-info">
            <h4>Map Stages Cleared</h4>
            <p>{mapStagesCleared}</p>
          </div>
        </div>

        <div className="stat-card ocean-card">
          <AppIcon icon="twemoji:trophy" className="stat-icon" />
          <div className="stat-info">
            <h4>My Batches</h4>
            <p>
              {earnedBadgesCount} / {badges.length}
            </p>
            <h4>Average Score</h4>
            <p>{Math.round(Number(progress?.averageScore || 0))}%</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon">
            <AppIcon icon="twemoji:trophy" />
          </div>
          <div className="stat-info">
            <h4>Course Batches Earned</h4>
            <p>
              {courseRowsLoading
                ? '—'
                : `${earnedCourseBatchCount}/${totalCourseBatchCount}`}
            </p>
          </div>
        </div>
      </div>

      <div className="progress-sections">
        <section className="progress-section ocean-card">
          <h3>
            Course Completion Roadmap <AppIcon icon="twemoji:compass" />
          </h3>

          {roadmapCourses.length === 0 ? (
            <div className="progress-empty-box">
              <p>
                Enroll in a course and study its modules, then clear all 5 Activity Map stages to
                unlock every stage batch and complete the course!
              </p>
              <button
                type="button"
                className="ocean-btn"
                onClick={() => navigate('/courses')}
              >
                Browse Courses &rarr;
              </button>
            </div>
          ) : (
            <div className="course-roadmap-list">
              {roadmapCourses.map((course) => {
                const courseId = course.courseId || course.id;
                const { state: enrollmentState } = getCourseEnrollmentInfo(
                  enrollments,
                  course
                );
                const summary = getCourseStageSummary({
                  courseId,
                  courseTitle: course.title,
                  completedMap
                });
                const isCourseDone =
                  enrollmentState === 'COMPLETED' ||
                  summary.isCourseCompleted ||
                  Boolean(progress?.completedCourses?.[String(courseId)]) ||
                  Boolean(progress?.completedCourses?.[course.title]);
                const earnedStageNumbers = new Set(
                  summary.earnedBadges.map((badge) => badge.stageNumber)
                );
                const percentage = Math.round(
                  (summary.stagesCompleted / OCEAN_STAGES.length) * 100
                );

                return (
                  <div
                    key={courseId || course.title}
                    className={`course-roadmap-card ${isCourseDone ? 'is-completed' : ''}`}
                  >
                    <div className="course-roadmap-top">
                      <div>
                        <span className="course-roadmap-subject">
                          {course.subject || 'Course'}
                        </span>
                        <h4>{course.title}</h4>
                      </div>

                      <div className="course-roadmap-actions">
                        <span
                          className={`course-roadmap-status ${isCourseDone ? 'done' : ''}`}
                        >
                          {isCourseDone
                            ? 'Course Completed • 5/5 Batches'
                            : `${summary.stagesCompleted}/5 Map Stages`}
                        </span>
                        <button
                          type="button"
                          className="ocean-btn roadmap-map-btn"
                          onClick={() =>
                            navigate('/activity-map', {
                              state: {
                                courseId,
                                course: course.title,
                                subject: course.subject,
                                from: 'progress'
                              }
                            })
                          }
                        >
                          {isCourseDone ? 'Review Map' : 'Open Activity Map'}
                        </button>
                      </div>
                    </div>

                    <div className="course-roadmap-bar">
                      <div
                        className="course-roadmap-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="course-roadmap-stages">
                      {OCEAN_STAGES.map((stage) => {
                        const unlocked =
                          earnedStageNumbers.has(stage.stageNumber) || isCourseDone;

                        return (
                          <div
                            key={stage.stageKey}
                            className={`roadmap-stage-pill ${unlocked ? 'earned' : 'locked'}`}
                            title={`${stage.title} — ${stage.rewardName}`}
                          >
                            <img src={stage.image} alt={stage.rewardName} />
                            <div>
                              <small>Stage {stage.stageNumber}</small>
                              <strong>{stage.rewardName}</strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="progress-section ocean-card">
          <h3>
            My Batches ({earnedBadgesCount}/{badges.length}){' '}
            <AppIcon icon="twemoji:military-medal" />
          </h3>

          <div className="badges-grid">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`badge-item ${badge.earned ? 'earned' : 'locked'} ${
                  badge.tier === 'diamond' ? 'diamond' : ''
                }`}
                title={badge.description || badge.requirement}
              >
                <div className="icon">
                  {badge.image ? (
                    <img
                      src={badge.image}
                      alt={badge.title || badge.name || 'Badge'}
                      className="badge-img"
                    />
                  ) : (
                    <AppIcon icon={badge.icon || 'twemoji:trophy'} />
                  )}
                </div>
                <p className="badge-title">{badge.name || badge.title}</p>
                <span className="badge-req">
                  {badge.description || badge.requirement}
                </span>
                <span className={`badge-pill ${badge.earned ? 'unlocked' : 'pending'}`}>
                  {badge.earned ? 'Unlocked!' : 'Locked'}
                </span>
=======
    [
      courseRows,
      completedMap,
      progress?.completedModuleExercises,
      progress?.recentScores,
      progress?.completedModules
    ]
  );

  const totalDoneExercisesAllCourses = useMemo(
    () => courseCards.reduce((sum, c) => sum + c.totalExercisesDone, 0),
    [courseCards]
  );

  const subjectEntries = Object.entries(progress?.subjectProgress || {});

  return (
    <div className="progress-page">
      {/* 1. Playful Ocean Progress Header (No flow steps, no deleted stat cards) */}
      <header className="progress-hero ocean-card">
        <div className="progress-hero-decor" aria-hidden="true">
          <span className="ph-dot ph-dot-1" />
          <span className="ph-dot ph-dot-2" />
        </div>

        <div className="progress-hero-left">
          <div className="progress-hero-orb animate-float" aria-hidden="true">
            <AppIcon icon="twemoji:trophy" />
          </div>
          <div className="progress-hero-copy">
            <h2>
              My Progress <AppIcon icon="twemoji:sparkles" />
            </h2>
            <p>See every module exercise you finish and collect your ocean course badges!</p>
          </div>
        </div>

        <div className="progress-hero-pill">
          <span className="hero-pill-icon">
            <AppIcon icon="twemoji:graduation-cap" />
          </span>
          <div className="hero-pill-text">
            <strong>{completedCoursesCount}</strong>
            <span>{completedCoursesCount === 1 ? 'Course Done' : 'Courses Done'}</span>
          </div>
        </div>
      </header>

      <div className="progress-sections">
        {/* 2. NEW: Each Course -> Each Module Done Exercises Progress */}
        <section className="progress-section ocean-card module-exercises-section">
          <div className="section-heading-row">
            <div>
              <h3>
                <AppIcon icon="twemoji:pencil" /> Module Exercises Progress
              </h3>
              <p>Track how many exercises you have completed inside each course module.</p>
            </div>
            <span className="section-pill">
              <AppIcon icon="twemoji:check-mark-button" /> {totalDoneExercisesAllCourses}{' '}
              {totalDoneExercisesAllCourses === 1 ? 'Exercise Done' : 'Exercises Done'}
            </span>
          </div>

          {courseRowsLoading ? (
            <div className="course-progress-empty">
              <div className="progress-loading-orbit">
                <AppIcon icon="twemoji:compass" />
>>>>>>> Stashed changes
              </div>
              <p>Loading your module exercises...</p>
            </div>
          ) : courseCards.length === 0 ? (
            <div className="course-progress-empty">
              <div className="empty-bubble">
                <AppIcon icon="twemoji:books" />
              </div>
              <p>Join a course to start completing fun module exercises!</p>
              <button
                type="button"
                className="kid-pill-btn play-btn"
                onClick={() => navigate('/courses')}
              >
                Explore Courses →
              </button>
            </div>
          ) : (
            <div className="course-modules-stack">
              {courseCards.map((course) => (
                <article
                  key={`mod-ex-${course.courseId || course.title}`}
                  className={`course-module-group tone-${course.theme.tone}`}
                >
                  <div className={`course-module-group-header tone-${course.theme.tone}`}>
                    <div className="cmg-title-wrap">
                      <div className={`cmg-icon tone-${course.theme.tone}`}>
                        {course.thumbnailUrl ? (
                          <img src={course.thumbnailUrl} alt="" />
                        ) : (
                          <AppIcon icon={course.image || course.theme.icon} />
                        )}
                      </div>
                      <div className="cmg-title-copy">
                        <span className="cmg-subject-tag">{course.subject || 'Course'}</span>
                        <h4>{course.title}</h4>
                      </div>
                    </div>

                    <div className="cmg-header-right">
                      <span className="cmg-exercise-summary-pill">
                        <AppIcon icon="twemoji:sparkles" />{' '}
                        {course.totalExercisesTarget > 0
                          ? `${course.totalExercisesDone}/${course.totalExercisesTarget} Done`
                          : `${course.totalExercisesDone} Done`}
                      </span>
                      <button
                        type="button"
                        className="kid-pill-btn subtle-btn"
                        onClick={() =>
                          navigate('/modules', {
                            state: {
                              course: course.title,
                              courseId: course.courseId,
                              subject: course.subject
                            }
                          })
                        }
                      >
                        Modules →
                      </button>
                    </div>
                  </div>

                  {course.moduleExerciseProgress.length === 0 ? (
                    <div className="module-empty-row">
                      <span>No modules added to this course yet.</span>
                    </div>
                  ) : (
                    <div className="module-exercise-grid">
                      {course.moduleExerciseProgress.map((mod) => (
                        <div
                          key={mod.moduleId || mod.title}
                          className={`module-exercise-tile ${mod.isAllDone ? 'is-done' : ''}`}
                        >
                          <div className="module-tile-top">
                            <div className="module-tile-id">
                              <span className={`module-num-badge tone-${course.theme.tone}`}>
                                {String(mod.orderNumber).padStart(2, '0')}
                              </span>
                              <span className="module-tile-icon" aria-hidden="true">
                                <AppIcon icon={mod.image || 'twemoji:open-book'} />
                              </span>
                              <h5>{mod.title}</h5>
                            </div>
                            <span className={`module-count-chip ${mod.doneCount > 0 ? 'has-done' : ''}`}>
                              {mod.totalCount > 0
                                ? `${mod.doneCount}/${mod.totalCount}`
                                : `${mod.doneCount} Done`}
                            </span>
                          </div>

                          <div
                            className="module-progress-track"
                            role="progressbar"
                            aria-valuenow={mod.percentage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <span
                              className={`tone-${course.theme.tone}`}
                              style={{ width: `${mod.percentage}%` }}
                            />
                          </div>

                          <div className="module-tile-bottom">
                            {mod.doneExercises.length > 0 ? (
                              <div className="done-exercise-chips">
                                {mod.doneExercises.slice(0, 3).map((ex) => (
                                  <span
                                    key={ex.key}
                                    className="done-exercise-chip"
                                    title={`${ex.label}: ${ex.percentage}%`}
                                  >
                                    <AppIcon icon={ex.icon} />
                                    {ex.label}
                                    <strong>{ex.percentage}%</strong>
                                  </span>
                                ))}
                                {mod.doneExercises.length > 3 && (
                                  <span className="done-exercise-more">
                                    +{mod.doneExercises.length - 3} more
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="module-not-started-label">
                                Ready for your first exercise!
                              </span>
                            )}

                            <button
                              type="button"
                              className={`module-practice-btn tone-${course.theme.tone}`}
                              onClick={() =>
                                navigate('/notes', {
                                  state: {
                                    course: course.title,
                                    courseId: course.courseId,
                                    module: mod.title,
                                    moduleId: mod.moduleId,
                                    subject: course.subject,
                                    focusActivities: true
                                  }
                                })
                              }
                            >
                              {mod.doneCount > 0 ? 'Practice →' : 'Start →'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 3. Progress by Course (5-Stage Ocean Badges per Course) */}
        <section className="progress-section ocean-card course-progress-section">
          <div className="section-heading-row">
            <div>
              <h3>
                <AppIcon icon="twemoji:world-map" /> Progress by Course
              </h3>
              <p>Clear each course&apos;s 5 ocean stages to unlock every badge!</p>
            </div>
            <span className="section-pill">
              {courseCards.length} {courseCards.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>
<<<<<<< Updated upstream
        </section>

        <section className="progress-section ocean-card">
          <h3>
            Subject Mastery <AppIcon icon="twemoji:books" />
          </h3>
          <div className="subject-progress">
            {Object.entries(progress?.subjectProgress || {}).map(([subject, data]) => (
              <div key={subject} className="sub-prog-item">
                <div className="prog-label">
                  <span>{subject}</span>
                  <span>{data.percentage}%</span>
                </div>
                <div className="prog-bar">
                  <div
                    className="fill"
                    style={{
                      width: `${data.percentage}%`,
                      background: data.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="progress-section glass-panel course-progress-section">
          <div className="course-progress-section-heading">
            <div>
              <h3>
                Progress by Course <AppIcon icon="twemoji:books" />
              </h3>
              <p>
                Each course has its own five-stage path. Earn a batch by scoring 40% or higher
                on that stage.
              </p>
            </div>
            <span className="course-count-pill">
              {courseCards.length} {courseCards.length === 1 ? 'course' : 'courses'}
            </span>
          </div>
=======
>>>>>>> Stashed changes

          {courseRowsLoading ? (
            <div className="course-progress-empty">
              <div className="progress-loading-orbit">
                <AppIcon icon="twemoji:compass" />
              </div>
              <p>Loading your course progress...</p>
            </div>
          ) : courseCards.length === 0 ? (
            <div className="course-progress-empty">
<<<<<<< Updated upstream
              <AppIcon icon="twemoji:compass" />
              <p>No active courses yet. Request enrollment from Courses to start earning batches.</p>
=======
              <div className="empty-bubble">
                <AppIcon icon="twemoji:compass" />
              </div>
              <p>No active courses yet. Enroll in a course to start your ocean journey!</p>
>>>>>>> Stashed changes
            </div>
          ) : (
            <div className="course-progress-list">
              {courseCards.map((course) => (
                <article
<<<<<<< Updated upstream
                  className="course-progress-card"
                  key={`${getCourseId(course) || 'course'}-${normalizeCourseTitle(
                    course.title
                  )}`}
                >
                  <div className="course-progress-card-header">
                    <div className="course-progress-title-wrap">
                      <div className="course-progress-icon">
                        {course.thumbnailUrl ? (
                          <img src={course.thumbnailUrl} alt="" />
                        ) : (
                          <AppIcon icon={course.image || 'twemoji:books'} />
                        )}
                      </div>
                      <div>
                        <span className="course-progress-eyebrow">COURSE JOURNEY</span>
                        <h4>{course.title}</h4>
                        <p>
                          {course.subject || 'General'}
                          {course.gradeLevel ? ` • ${course.gradeLevel}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="course-progress-percent">
                      {course.coursePercentage}%
                    </span>
=======
                  className={`course-progress-card tone-${course.theme.tone}`}
                  key={`${course.courseId || 'course'}-${normalizeText(course.title)}`}
                >
                  <div className="course-progress-card-header">
                    <div className="course-progress-title-wrap">
                      <div className={`course-progress-icon tone-${course.theme.tone}`}>
                        {course.thumbnailUrl ? (
                          <img src={course.thumbnailUrl} alt="" />
                        ) : (
                          <AppIcon icon={course.image || course.theme.icon} />
                        )}
                      </div>
                      <div>
                        <span className="course-progress-subject-tag">
                          {course.subject || 'General'}
                        </span>
                        <h4>{course.title}</h4>
                      </div>
                    </div>

                    <div className="course-progress-right-actions">
                      <span className="course-progress-percent">
                        {course.coursePercentage}%
                      </span>
                      <button
                        type="button"
                        className="kid-pill-btn map-btn"
                        onClick={() =>
                          navigate('/activity-map', {
                            state: {
                              courseId: course.courseId,
                              course: course.title,
                              subject: course.subject,
                              from: 'progress'
                            }
                          })
                        }
                      >
                        <AppIcon icon="twemoji:world-map" /> Activity Map
                      </button>
                    </div>
>>>>>>> Stashed changes
                  </div>

                  <div
                    className="course-progress-track"
                    aria-label={`${course.coursePercentage}% course progress`}
                  >
                    <span style={{ width: `${course.coursePercentage}%` }} />
                  </div>

<<<<<<< Updated upstream
                  <div className="course-progress-meta">
                    <span>
                      <AppIcon icon="twemoji:books" />{' '}
                      {course.totalModules > 0
                        ? `${course.completedModules}/${course.totalModules} modules`
                        : 'Course content'}
                    </span>
                    <span>
                      <AppIcon icon="twemoji:trophy" />{' '}
                      {course.completedStages.length}/5 batches earned
                    </span>
                  </div>

                  <div
                    className="course-batches-grid"
                    aria-label={`${course.title} batches`}
=======
                  <div
                    className="course-batches-grid"
                    aria-label={`${course.title} badges`}
>>>>>>> Stashed changes
                  >
                    {course.batches.map((batch) => (
                      <div
                        className={`course-batch ${batch.earned ? 'earned' : 'locked'}`}
                        key={batch.rewardBadgeId || batch.stageNumber}
<<<<<<< Updated upstream
=======
                        style={{
                          '--stage-accent': batch.accentColor,
                          '--stage-glow': batch.glowColor
                        }}
>>>>>>> Stashed changes
                      >
                        <div className="course-batch-image-wrap">
                          <img
                            src={batch.image}
                            alt={batch.rewardName || `Stage ${batch.stageNumber}`}
                            className="course-batch-image"
                          />
                          {!batch.earned && (
                            <span className="course-batch-lock">
                              <AppIcon icon="twemoji:locked" />
                            </span>
                          )}
                        </div>
                        <div className="course-batch-copy">
                          <strong>{batch.rewardName}</strong>
                          <small>
                            Stage {batch.stageNumber}
                            {batch.score !== null ? ` • ${batch.score}%` : ''}
                          </small>
                        </div>
                        <span className="course-batch-status">
<<<<<<< Updated upstream
                          {batch.earned ? 'Earned' : 'Locked'}
=======
                          {batch.earned ? 'Earned ★' : 'Locked'}
>>>>>>> Stashed changes
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

<<<<<<< Updated upstream
        <section className="progress-section glass-panel">
          <h3>
            Activity Map Scores <AppIcon icon="twemoji:memo" />
          </h3>

          {recentScores.length === 0 ? (
            <p className="no-scores-msg">
              No Activity Map stages completed yet. Study your course modules and pass Stage 1
              on the Activity Map!
            </p>
          ) : (
            <div className="scored-activities-list">
              {recentScores.map((entry, index) => {
                const stageMeta = entry.stageNumber
                  ? getOceanStageMeta(entry.stageNumber)
                  : null;

                return (
                  <div
                    key={`${entry.title || 'activity'}-${index}`}
                    className="scored-activity-row"
                  >
                    <div className="scored-act-main">
                      <strong>{entry.title || 'Activity'}</strong>
                      <span>
                        {entry.subject || 'General'}
                        {entry.stageReward ? ` • ${entry.stageReward} Batch` : ''}
                      </span>
                    </div>
                    <div className="scored-act-right">
                      <span className="scored-pct-badge">
                        {Number(entry.percentage || 0)}%
                      </span>
                      {stageMeta?.image ? (
                        <img
                          src={stageMeta.image}
                          alt={stageMeta.rewardName}
                          className="scored-stage-thumb"
                          title={`${stageMeta.rewardName} Batch`}
                        />
                      ) : (
                        <AppIcon
                          icon="twemoji:trophy"
                          className="scored-medal-icon"
                        />
                      )}
=======
        {/* 4. Subject Mastery (Playful Subject Tiles) */}
        {subjectEntries.length > 0 && (
          <section className="progress-section ocean-card subject-mastery-section">
            <div className="section-heading-row">
              <div>
                <h3>
                  <AppIcon icon="twemoji:glowing-star" /> Subject Mastery
                </h3>
                <p>Watch your ocean power grow in every subject!</p>
              </div>
            </div>

            <div className="subject-mastery-grid">
              {subjectEntries.map(([subject, data], idx) => {
                const theme = getSubjectTheme(subject, idx);
                const pct = Math.round(Math.max(0, Math.min(100, Number(data?.percentage || 0))));
                return (
                  <div key={subject} className={`subject-mastery-card tone-${theme.tone}`}>
                    <div className="subject-mastery-top">
                      <span className={`subject-mastery-icon tone-${theme.tone}`}>
                        <AppIcon icon={theme.icon} />
                      </span>
                      <div className="subject-mastery-info">
                        <h4>{subject}</h4>
                        <span className="subject-mastery-pct">{pct}%</span>
                      </div>
                    </div>
                    <div className="prog-bar">
                      <div
                        className="fill"
                        style={{
                          width: `${pct}%`,
                          background: data?.color || undefined
                        }}
                      />
>>>>>>> Stashed changes
                    </div>
                  </div>
                );
              })}
            </div>
<<<<<<< Updated upstream
          )}
        </section>
=======
          </section>
        )}
>>>>>>> Stashed changes
      </div>
    </div>
  );
};

export default Progress;
