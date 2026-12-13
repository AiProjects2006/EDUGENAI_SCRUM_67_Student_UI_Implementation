import stage1Img from '../../../assets/stages/stage1_ocean_explorer.jpg';
import stage2Img from '../../../assets/stages/stage2_coral_explorer.jpg';
import stage3Img from '../../../assets/stages/stage3_pearl_guardian.jpg';
import stage4Img from '../../../assets/stages/stage4_deep_sea_master.jpg';
import stage5Img from '../../../assets/stages/stage5_ocean_champion.jpg';
import { mockActivities } from '../../../data/mockActivities';
import { getQuestionTypeMeta } from '../../../services/AIService';

export const OCEAN_STAGES = [
  {
    stageNumber: 1,
    stageKey: 'stage_1',
    title: 'Stage 1 – Start Stage',
    shortTitle: 'Start Stage',
    difficultyLabel: 'Beginner',
    difficultyTone: 'beginner',
    description: 'Begin your ocean learning journey and warm up with foundational concepts.',
    rewardName: 'Ocean Explorer',
    rewardBadgeId: 'stage_ocean_explorer',
    rewardTier: 'bronze',
    rewardIcon: 'twemoji:compass',
    image: stage1Img,
    depthLabel: 'Sunlight Shoals',
    accentColor: '#48cae4',
    glowColor: 'rgba(72, 202, 228, 0.55)'
  },
  {
    stageNumber: 2,
    stageKey: 'stage_2',
    title: 'Stage 2 – Easy Stage',
    shortTitle: 'Easy Stage',
    difficultyLabel: 'Easy',
    difficultyTone: 'easy',
    description: 'Test basic knowledge and understanding.',
    rewardName: 'Coral Explorer',
    rewardBadgeId: 'stage_coral_explorer',
    rewardTier: 'silver',
    rewardIcon: 'twemoji:coral',
    image: stage2Img,
    depthLabel: 'Coral Reef',
    accentColor: '#06d6a0',
    glowColor: 'rgba(6, 214, 160, 0.55)'
  },
  {
    stageNumber: 3,
    stageKey: 'stage_3',
    title: 'Stage 3 – Medium Stage',
    shortTitle: 'Medium Stage',
    difficultyLabel: 'Intermediate',
    difficultyTone: 'intermediate',
    description: 'Test conceptual understanding and application.',
    rewardName: 'Pearl Guardian',
    rewardBadgeId: 'stage_pearl_guardian',
    rewardTier: 'silver',
    rewardIcon: 'twemoji:oyster',
    image: stage3Img,
    depthLabel: 'Pearl Lagoon',
    accentColor: '#66f2ff',
    glowColor: 'rgba(102, 242, 255, 0.58)'
  },
  {
    stageNumber: 4,
    stageKey: 'stage_4',
    title: 'Stage 4 – Hard Stage',
    shortTitle: 'Hard Stage',
    difficultyLabel: 'Advanced',
    difficultyTone: 'advanced',
    description: 'Test deeper knowledge, reasoning and problem-solving.',
    rewardName: 'Deep Sea Master',
    rewardBadgeId: 'stage_deep_sea_master',
    rewardTier: 'gold',
    rewardIcon: 'twemoji:whale',
    image: stage4Img,
    depthLabel: 'Midnight Trench',
    accentColor: '#a78bfa',
    glowColor: 'rgba(167, 139, 250, 0.58)'
  },
  {
    stageNumber: 5,
    stageKey: 'stage_5',
    title: 'Stage 5 – Final Stage',
    shortTitle: 'Final Stage',
    difficultyLabel: 'Final Challenge',
    difficultyTone: 'final',
    description: 'A comprehensive assessment covering the entire learning content.',
    rewardName: 'Ocean Champion',
    rewardBadgeId: 'stage_ocean_champion',
    rewardTier: 'diamond',
    rewardIcon: 'twemoji:trident-emblem',
    image: stage5Img,
    depthLabel: 'Abyssal Crown',
    accentColor: '#ffd166',
    glowColor: 'rgba(255, 209, 102, 0.65)'
  }
];

export const STAGE_REWARD_BADGES = OCEAN_STAGES.map((stage) => ({
  id: stage.rewardBadgeId,
  name: stage.rewardName,
  icon: stage.rewardIcon,
  image: stage.image,
  tier: stage.rewardTier,
  isStageReward: true,
  stageNumber: stage.stageNumber,
  requirement: `Complete ${stage.title} (40%+)`
}));

export const getOceanStageMeta = (stageNumber) =>
  OCEAN_STAGES.find((s) => s.stageNumber === Number(stageNumber)) || OCEAN_STAGES[0];

const slugifyScope = (value = '') =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/**
 * Returns the stable storage scope for a map. Course maps must never share
 * built-in stage progress with another course.
 */
export const getActivityMapScope = (context = {}) => {
  if (context.moduleId) return `mod-${context.moduleId}`;
  if (context.courseId) return `course-${context.courseId}`;
  if (context.module) return `module-${slugifyScope(context.module)}`;
  if (context.course) return `course-${slugifyScope(context.course)}`;
  return '';
};

export const getStageQuestKey = (stageNumber, context = {}) => {
  const scope = getActivityMapScope(context);
  return `${scope ? `${scope}-` : ''}stage-quest-${Number(stageNumber)}`;
};

const parseExplicitStageNumber = (activity = {}) => {
  if (activity.stageNumber >= 1 && activity.stageNumber <= 5) {
    return Number(activity.stageNumber);
  }
  const haystack = `${activity.title || ''} ${activity.description || ''}`.toLowerCase();
  const stageMatch = haystack.match(/\[?\s*stage\s*([1-5])\s*\]?/i);
  if (stageMatch) return Number(stageMatch[1]);
  if (haystack.includes('start stage') || haystack.includes('beginner')) return 1;
  if (haystack.includes('final stage') || haystack.includes('final challenge')) return 5;
  return null;
};

const inferStageNumberForActivity = (act, idx, totalCount) => {
  const explicit = parseExplicitStageNumber(act);
  if (explicit) return explicit;

  const diff = String(act?.difficulty || 'MEDIUM').toUpperCase();

  if (totalCount <= 1) return 1;

  if (totalCount === 2) {
    if (idx === 0) return 1;
    if (diff === 'HARD') return 4;
    if (diff === 'MEDIUM') return 3;
    return 2;
  }

  if (totalCount === 3) {
    if (idx === 0) return 1;
    if (idx === 2) return 5;
    if (diff === 'EASY') return 2;
    if (diff === 'HARD') return 4;
    return 3;
  }

  if (totalCount === 4) {
    if (idx === 0) return 1;
    if (idx === 3) return 5;
    if (idx === 1) return diff === 'HARD' ? 4 : diff === 'MEDIUM' ? 3 : 2;
    return diff === 'EASY' ? 2 : diff === 'MEDIUM' ? 3 : 4;
  }

  // 5 or more Creator activities: fill Stage 1 (start) through Stage 5 (final)
  if (idx === 0) return 1;
  if (idx === totalCount - 1) return 5;

  const progressRatio = (idx - 1) / Math.max(1, totalCount - 3);
  const positionalStage = Math.min(4, Math.max(2, Math.round(2 + progressRatio * 2)));
  if (diff === 'EASY' && positionalStage > 2 && idx <= Math.ceil(totalCount / 2)) {
    return 2;
  }
  if (diff === 'HARD' && positionalStage < 4 && idx >= Math.floor(totalCount / 2)) {
    return 4;
  }
  return positionalStage;
};

const BUILTIN_STAGE_POOL = {
  1: mockActivities.filter((a) => a.level === 1),
  2: mockActivities.filter((a) => a.level === 2),
  3: mockActivities.filter((a) => a.level === 3),
  4: mockActivities.filter((a) => a.level === 5 || a.level === 4).slice(0, 5),
  5: [...mockActivities.filter((a) => a.level === 6), ...mockActivities.filter((a) => a.id === 903)].slice(0, 5)
};

export const getBuiltInQuestionsForStage = (stageNumber) => {
  const pool = BUILTIN_STAGE_POOL[Number(stageNumber)] || BUILTIN_STAGE_POOL[1];
  return pool.map((q) => ({ ...q }));
};

/**
 * Builds the 5-Stage Ocean Activity Map model.
 * Combines uploaded Content Creator activities into Stages 1..5 (if present),
 * or powers interactive Stage Challenges when exploring the 5-stage ocean quest.
 */
export const buildOceanStageMap = ({
  creatorActivities = [],
  completedMap = {},
  moduleContext = null
}) => {
  const sortedCreator = Array.isArray(creatorActivities)
    ? [...creatorActivities].sort((a, b) => (a.displayOrder - b.displayOrder) || (a.activityId - b.activityId))
    : [];

  const hasCreatorActivities = sortedCreator.length > 0;
  const buckets = { 1: [], 2: [], 3: [], 4: [], 5: [] };

  sortedCreator.forEach((act, idx) => {
    const stageNum = inferStageNumberForActivity(act, idx, sortedCreator.length);
    const meta = getQuestionTypeMeta(act.activityType);
    const rec = completedMap[String(act.activityId)] || null;
    const isPassed = Boolean(rec && rec.percentage >= 40);

    buckets[stageNum].push({
      activityKey: String(act.activityId),
      activityId: act.activityId,
      title: act.title || `${meta.shortLabel} Activity`,
      type: act.activityType,
      typeLabel: act.typeLabel || meta.label,
      difficulty: act.difficulty || 'MEDIUM',
      totalMarks: act.totalMarks || act.questions?.length || 1,
      icon: meta.icon,
      questionCount: act.questions?.length || 0,
      questions: act.questions || [],
      rawActivity: act,
      isBuiltInStage: false,
      isCompleted: isPassed,
      bestScore: rec?.percentage ?? null
    });
  });

  const isCourseMap = Boolean(
    moduleContext &&
    !moduleContext.moduleId &&
    (moduleContext.courseId || moduleContext.course)
  );

  const getQuestRecord = (stageNumber) => {
    const stageQuestKey = getStageQuestKey(stageNumber, moduleContext);
    if (isCourseMap) return completedMap[stageQuestKey] || null;
    return completedMap[stageQuestKey]
      || completedMap[`stage-quest-${stageNumber}`]
      || completedMap[`stage-${stageNumber}`]
      || null;
  };

  const createBuiltInQuestActivity = (stageDef, rec = null) => {
    const builtInQuestions = getBuiltInQuestionsForStage(stageDef.stageNumber);
    const stageQuestKey = getStageQuestKey(stageDef.stageNumber, moduleContext);
    const isCompleted = isPassedMapEntry(rec);

    return {
      activityKey: stageQuestKey,
      activityId: null,
      title: `${stageDef.shortTitle} Challenge`,
      type: builtInQuestions[0]?.activityType || 'MCQ',
      typeLabel: `${stageDef.difficultyLabel} Mix`,
      difficulty: stageDef.difficultyLabel.toUpperCase(),
      totalMarks: builtInQuestions.length,
      icon: stageDef.rewardIcon,
      questionCount: builtInQuestions.length,
      questions: builtInQuestions,
      rawActivity: null,
      isBuiltInStage: true,
      isCompleted,
      bestScore: rec?.percentage ?? null
    };
  };

  // Determine sequential unlock gate across playable stages.
  // A course map always exposes all five stages, even when a teacher has not
  // uploaded an activity for one of them yet; that stage uses its built-in quest.
  const stagesWithContent = OCEAN_STAGES.map((stageDef) => {
    const assigned = buckets[stageDef.stageNumber];
    const stageRecord = getQuestRecord(stageDef.stageNumber);

    if (hasCreatorActivities) {
      const hasAssigned = assigned.length > 0;
      const useBuiltInQuest = isCourseMap && !hasAssigned;
      const stageCompleted = hasAssigned
        ? assigned.every((item) => item.isCompleted)
        : useBuiltInQuest && isPassedMapEntry(stageRecord);
      const bestStageScore = hasAssigned
        ? assigned.reduce((max, item) => Math.max(max, item.bestScore ?? -1), -1)
        : (stageRecord?.percentage ?? -1);
      const builtInActivity = useBuiltInQuest
        ? createBuiltInQuestActivity(stageDef, stageRecord)
        : null;

      return {
        ...stageDef,
        mode: hasAssigned ? 'CREATOR' : useBuiltInQuest ? 'BUILTIN_QUEST' : 'OPTIONAL_WARMUP',
        activities: hasAssigned ? assigned : builtInActivity ? [builtInActivity] : [],
        hasAssignedActivity: hasAssigned || useBuiltInQuest,
        isCompleted: stageCompleted,
        bestScore: bestStageScore >= 0 ? bestStageScore : null,
        warmupQuestions: getBuiltInQuestionsForStage(stageDef.stageNumber)
      };
    }

    // Built-in 5-Stage Ocean Quest mode (no creator uploads yet / direct explore)
    const rec = getQuestRecord(stageDef.stageNumber);
    const questActivity = createBuiltInQuestActivity(stageDef, rec);

    return {
      ...stageDef,
      mode: 'BUILTIN_QUEST',
      activities: [questActivity],
      hasAssignedActivity: true,
      isCompleted: questActivity.isCompleted,
      bestScore: questActivity.bestScore,
      warmupQuestions: questActivity.questions
    };
  });

  // Sequential lock: every populated stage before the first unpassed populated stage is unlocked
  let gateBlocked = false;
  return stagesWithContent.map((stage) => {
    if (!stage.hasAssignedActivity && !stage.isCompleted) {
      // Unassigned teacher stage remains optional warmup and does not lock later stages
      return {
        ...stage,
        status: 'optional',
        rewardEarned: false
      };
    }

    if (stage.isCompleted) {
      return {
        ...stage,
        status: 'completed',
        rewardEarned: true
      };
    }

    if (!gateBlocked) {
      gateBlocked = true;
      return {
        ...stage,
        status: 'current',
        rewardEarned: false
      };
    }

    return {
      ...stage,
      status: 'locked',
      rewardEarned: false
    };
  });
};

const resolveEntryStageNumber = (entryKey = '', entry = {}) => {
  if (Number(entry?.stageNumber) >= 1 && Number(entry?.stageNumber) <= 5) {
    return Number(entry.stageNumber);
  }
  if (entry?.stageRewardId) {
    const matched = OCEAN_STAGES.find((s) => s.rewardBadgeId === entry.stageRewardId);
    if (matched) return matched.stageNumber;
  }
  const keyMatch = String(entryKey || '').match(/stage-quest-([1-5])$/);
  if (keyMatch) return Number(keyMatch[1]);
  return parseExplicitStageNumber(entry);
};

const isPassedMapEntry = (entry) =>
  Boolean(entry && (entry.passed || Number(entry.percentage || 0) >= 40));

/**
 * Gets the distinct passed stages for one course. Entries are matched by the
 * course id/title first, with module ids as a safe fallback for older records.
 */
export const getCourseStageProgress = ({
  completedMap = {},
  courseId = null,
  courseTitle = '',
  moduleIds = []
} = {}) => {
  const targetCourseId = courseId === null || courseId === undefined || courseId === ''
    ? ''
    : String(courseId);
  const targetCourseTitle = String(courseTitle || '').trim().toLowerCase();
  const targetModuleIds = new Set(
    (Array.isArray(moduleIds) ? moduleIds : [])
      .filter((id) => id !== null && id !== undefined && id !== '')
      .map((id) => String(id))
  );
  const completedStages = new Set();

  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!isPassedMapEntry(entry)) return;

    const entryCourseId = entry.courseId === null || entry.courseId === undefined || entry.courseId === ''
      ? ''
      : String(entry.courseId);
    const entryCourseTitle = String(entry.courseTitle || '').trim().toLowerCase();
    const entryModuleId = entry.moduleId === null || entry.moduleId === undefined || entry.moduleId === ''
      ? ''
      : String(entry.moduleId);
    const keyCourseMatch = String(entryKey).match(/^course-(.+)-stage-quest-[1-5]$/);

    let belongsToCourse = false;
    if (targetCourseId) {
      belongsToCourse = entryCourseId
        ? entryCourseId === targetCourseId
        : Boolean(keyCourseMatch && keyCourseMatch[1] === targetCourseId);
    }
    if (!belongsToCourse && targetCourseTitle && entryCourseTitle && (!targetCourseId || !entryCourseId)) {
      belongsToCourse = entryCourseTitle === targetCourseTitle;
    }
    if (!belongsToCourse && targetModuleIds.size && entryModuleId) {
      belongsToCourse = targetModuleIds.has(entryModuleId) && !entryCourseId;
    }
    if (!targetCourseId && !targetCourseTitle && !targetModuleIds.size) {
      belongsToCourse = true;
    }

    if (!belongsToCourse) return;
    const stageNumber = resolveEntryStageNumber(entryKey, entry);
    if (stageNumber >= 1 && stageNumber <= OCEAN_STAGES.length) {
      completedStages.add(stageNumber);
    }
  });

  return Array.from(completedStages).sort((a, b) => a - b);
};

export const isCourseActivityMapComplete = (options = {}) =>
  getCourseStageProgress(options).length >= OCEAN_STAGES.length;

export const getModuleEarnedStageBadges = ({
  moduleId,
  creatorActivities = [],
  completedMap = {},
  moduleContext = null
} = {}) => {
  const stages = buildOceanStageMap({
    creatorActivities,
    completedMap,
    moduleContext: moduleContext || (moduleId ? { moduleId } : null)
  });

  const earnedByStageNum = {};
  stages.forEach((stage) => {
    if (stage.status === 'completed' || stage.rewardEarned) {
      earnedByStageNum[stage.stageNumber] = {
        ...stage,
        badgeId: stage.rewardBadgeId,
        badgeName: stage.rewardName,
        bestScore: stage.bestScore
      };
    }
  });

  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;
    if (moduleId && String(entry.moduleId) !== String(moduleId)) return;
    const stageNum = resolveEntryStageNumber(entryKey, entry);
    if (stageNum >= 1 && stageNum <= 5 && !earnedByStageNum[stageNum]) {
      const stageDef = getOceanStageMeta(stageNum);
      earnedByStageNum[stageNum] = {
        ...stageDef,
        status: 'completed',
        rewardEarned: true,
        badgeId: stageDef.rewardBadgeId,
        badgeName: stageDef.rewardName,
        bestScore: entry.percentage ?? null
      };
    }
  });

  return Object.values(earnedByStageNum).sort((a, b) => a.stageNumber - b.stageNumber);
};

export const summarizeEarnedBadgesByCourseModule = ({
  completedMap = {},
  courses = []
} = {}) => {
  const courseById = {};
  (Array.isArray(courses) ? courses : []).forEach((course) => {
    const cId = course?.courseId || course?.id;
    if (cId) courseById[String(cId)] = course;
  });

  const groups = {};
  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;
    const stageNum = resolveEntryStageNumber(entryKey, entry);
    if (!stageNum || stageNum < 1 || stageNum > 5) return;

    const stageDef = getOceanStageMeta(stageNum);
    const modId = entry.moduleId ? String(entry.moduleId) : '';
    const courseId = entry.courseId ? String(entry.courseId) : '';
    const matchedCourse = courseId ? courseById[courseId] : null;
    const courseTitle = entry.courseTitle || matchedCourse?.title || matchedCourse?.name || '';
    const moduleTitle = entry.moduleTitle || (modId ? `Module #${modId}` : courseTitle || 'Course Activity Map');
    const groupKey = modId
      ? `mod-${modId}`
      : courseId
        ? `course-${courseId}`
        : moduleTitle
          ? `title-${moduleTitle}`
          : 'activity-map';

    if (!groups[groupKey]) {
      groups[groupKey] = {
        key: groupKey,
        courseId: entry.courseId || null,
        courseTitle,
        moduleId: entry.moduleId || null,
        moduleTitle,
        subject: entry.subject || matchedCourse?.subject || '',
        badgesByStage: {}
      };
    }
    if (!groups[groupKey].courseTitle && courseTitle) {
      groups[groupKey].courseTitle = courseTitle;
    }
    if (!groups[groupKey].badgesByStage[stageNum]) {
      groups[groupKey].badgesByStage[stageNum] = {
        ...stageDef,
        badgeId: stageDef.rewardBadgeId,
        badgeName: stageDef.rewardName,
        bestScore: entry.percentage ?? null,
        completedAt: entry.completedAt || null
      };
    }
  });

  return Object.values(groups)
    .map((group) => ({
      ...group,
      badges: Object.values(group.badgesByStage).sort((a, b) => a.stageNumber - b.stageNumber)
    }))
    .filter((group) => group.badges.length > 0);
};

export const getCourseStageSummary = ({
  completedMap = {},
  courseId = null,
  courseTitle = '',
  creatorActivities = []
} = {}) => {
  const cleanCourseId = courseId !== null && courseId !== undefined && courseId !== '' ? String(courseId) : '';
  const cleanCourseTitle = String(courseTitle || '').trim().toLowerCase();

  const matchesCourseEntry = (entryKey = '', entry = {}) => {
    if (!entry) return false;
    if (cleanCourseId && entry.courseId !== null && entry.courseId !== undefined && String(entry.courseId) === cleanCourseId) {
      return true;
    }
    if (cleanCourseId && String(entryKey).startsWith(`course-${cleanCourseId}-stage-quest-`)) {
      return true;
    }
    if (cleanCourseTitle && String(entry.courseTitle || '').trim().toLowerCase() === cleanCourseTitle) {
      return true;
    }
    return false;
  };

  if (Array.isArray(creatorActivities) && creatorActivities.length > 0) {
    const stages = buildOceanStageMap({
      creatorActivities,
      completedMap,
      moduleContext: { courseId, course: courseTitle }
    });
    const earnedByStage = {};
    stages.forEach((stage) => {
      if (stage.status === 'completed' || stage.rewardEarned) {
        earnedByStage[stage.stageNumber] = {
          ...stage,
          badgeId: stage.rewardBadgeId,
          badgeName: stage.rewardName
        };
      }
    });
    Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
      if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;
      if (!matchesCourseEntry(entryKey, entry)) return;
      const stageNum = resolveEntryStageNumber(entryKey, entry);
      if (stageNum >= 1 && stageNum <= 5 && !earnedByStage[stageNum]) {
        const stageDef = getOceanStageMeta(stageNum);
        earnedByStage[stageNum] = {
          ...stageDef,
          status: 'completed',
          rewardEarned: true,
          badgeId: stageDef.rewardBadgeId,
          badgeName: stageDef.rewardName,
          bestScore: entry.percentage ?? null
        };
      }
    });
    const earnedBadges = Object.values(earnedByStage).sort((a, b) => a.stageNumber - b.stageNumber);
    return {
      stagesCompleted: earnedBadges.length,
      totalStages: OCEAN_STAGES.length,
      earnedBadges,
      isCourseCompleted: earnedBadges.length >= OCEAN_STAGES.length
    };
  }

  const earnedByStage = {};
  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;
    if (!matchesCourseEntry(entryKey, entry)) return;
    const stageNum = resolveEntryStageNumber(entryKey, entry);
    if (stageNum >= 1 && stageNum <= 5 && !earnedByStage[stageNum]) {
      const stageDef = getOceanStageMeta(stageNum);
      earnedByStage[stageNum] = {
        ...stageDef,
        status: 'completed',
        rewardEarned: true,
        badgeId: stageDef.rewardBadgeId,
        badgeName: stageDef.rewardName,
        bestScore: entry.percentage ?? null
      };
    }
  });

  const earnedBadges = Object.values(earnedByStage).sort((a, b) => a.stageNumber - b.stageNumber);
  return {
    stagesCompleted: earnedBadges.length,
    totalStages: OCEAN_STAGES.length,
    earnedBadges,
    isCourseCompleted: earnedBadges.length >= OCEAN_STAGES.length
  };
};
