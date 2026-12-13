<<<<<<< Updated upstream
=======
import { apiRequest } from './api';

// Map UI names to ActivityType enum understood by Activity Service
export const TYPE_MAP = {
  'Multiple Choice Questions (MCQ)': 'MCQ',
  'True/False': 'TRUE_FALSE',
  'Fill in the Blanks': 'FILL_BLANK',
  'Match the Following': 'MATCHING',
  'Sorting': 'SORTING',
  'Drag and Drop': 'DRAG_DROP',
  'Poll': 'POLL',
  'Short Answer': 'SHORT_ANSWER',
  'Hotspot Activity': 'HOTSPOT',
  'Problem Solving Exercise': 'PROBLEM_SOLVING',
  'Application-Based Questions': 'APPLICATION_BASED'
};

// Map backend enum to frontend renderer component types
export const RENDERER_TYPE_MAP = {
  'MCQ': 'MCQ',
  'TRUE_FALSE': 'TRUE_FALSE',
  'FILL_BLANK': 'FILL_BLANKS',
  'FILL_BLANKS': 'FILL_BLANKS',
  'MATCHING': 'MATCH_FOLLOWING',
  'MATCH_FOLLOWING': 'MATCH_FOLLOWING',
  'SORTING': 'SORTING',
  'DRAG_DROP': 'DRAG_DROP',
  'POLL': 'POLL',
  'SHORT_ANSWER': 'SHORT_ANSWER',
  'HOTSPOT': 'HOTSPOT',
  'PROBLEM_SOLVING': 'PROBLEM_SOLVING',
  'APPLICATION_BASED': 'APPLICATION',
  'APPLICATION': 'APPLICATION'
};

export const QUESTION_TYPE_META = {
  MCQ: { label: 'Multiple Choice (MCQ)', shortLabel: 'MCQ', icon: 'twemoji:question-mark', color: '#3b82f6' },
  TRUE_FALSE: { label: 'True / False', shortLabel: 'True/False', icon: 'twemoji:check-mark-button', color: '#10b981' },
  FILL_BLANK: { label: 'Fill in the Blanks', shortLabel: 'Fill Blank', icon: 'twemoji:pencil', color: '#f59e0b' },
  FILL_BLANKS: { label: 'Fill in the Blanks', shortLabel: 'Fill Blank', icon: 'twemoji:pencil', color: '#f59e0b' },
  MATCHING: { label: 'Match the Following', shortLabel: 'Matching', icon: 'twemoji:link', color: '#ec4899' },
  MATCH_FOLLOWING: { label: 'Match the Following', shortLabel: 'Matching', icon: 'twemoji:link', color: '#ec4899' },
  SORTING: { label: 'Category Sorting', shortLabel: 'Sorting', icon: 'twemoji:card-file-box', color: '#14b8a6' },
  DRAG_DROP: { label: 'Drag & Drop Order', shortLabel: 'Drag & Drop', icon: 'twemoji:puzzle-piece', color: '#f97316' },
  POLL: { label: 'Classroom Poll', shortLabel: 'Poll', icon: 'twemoji:bar-chart', color: '#06b6d4' },
  SHORT_ANSWER: { label: 'Short Answer', shortLabel: 'Short Answer', icon: 'twemoji:thinking-face', color: '#eab308' },
  HOTSPOT: { label: 'Hotspot Activity', shortLabel: 'Hotspot', icon: 'twemoji:magnifying-glass-tilted-right', color: '#ef4444' },
  PROBLEM_SOLVING: { label: 'Problem Solving', shortLabel: 'Problem Solving', icon: 'twemoji:abacus', color: '#a855f7' },
  APPLICATION_BASED: { label: 'Application Scenario', shortLabel: 'Application', icon: 'twemoji:light-bulb', color: '#22c55e' },
  APPLICATION: { label: 'Application Scenario', shortLabel: 'Application', icon: 'twemoji:light-bulb', color: '#22c55e' }
};

export const normalizeActivityEnum = (rawType) => {
  if (!rawType) return 'MCQ';
  if (TYPE_MAP[rawType]) return TYPE_MAP[rawType];
  const upper = String(rawType).trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (upper === 'FILL_IN_THE_BLANKS' || upper === 'FILL_BLANKS') return 'FILL_BLANK';
  if (upper === 'MATCH_THE_FOLLOWING' || upper === 'MATCH_FOLLOWING') return 'MATCHING';
  if (upper === 'DRAG_AND_DROP') return 'DRAG_DROP';
  if (upper === 'APPLICATION') return 'APPLICATION_BASED';
  return upper;
};

export const getQuestionTypeMeta = (rawType) => {
  const norm = normalizeActivityEnum(rawType);
  return QUESTION_TYPE_META[norm] || QUESTION_TYPE_META[rawType] || {
    label: String(rawType || 'Activity'),
    shortLabel: String(rawType || 'Activity'),
    icon: 'twemoji:sparkles',
    color: '#3b82f6'
  };
};

const STUDENT_AI_STORAGE_KEY = 'student_ai_activities';

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'among', 'answer', 'because', 'between',
  'could', 'describe', 'every', 'explain', 'first', 'found', 'should', 'student',
  'students', 'their', 'there', 'these', 'those', 'through', 'using', 'where',
  'which', 'while', 'would', 'write'
]);

const extractKeywordsFromRubric = (rubric = '') => {
  if (!rubric || typeof rubric !== 'string') return [];
  const words = rubric
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return Array.from(new Set(words)).slice(0, 6);
};

class AIService {
  /**
   * Request AI-generated practice activity for a student.
   * Student AI activities are never saved to the official Content Creator module curriculum.
   */
  async generateActivity({
    moduleId = null,
    courseId = null,
    gradeLevel = null,
    subject = 'Science',
    topic = 'Photosynthesis',
    activityType = 'MCQ',
    difficulty = 'MEDIUM',
    count = 5,
    lessonContent = null
  }) {
    const enumType = normalizeActivityEnum(activityType);
    const diffUpper = (difficulty || 'MEDIUM').toUpperCase();

    const payload = {
      ...(moduleId ? { moduleId: Number(moduleId) } : {}),
      ...(courseId ? { courseId: Number(courseId) } : {}),
      ...(gradeLevel ? { gradeLevel } : {}),
      subject: subject || 'Science',
      topic: topic || 'General Science',
      activityType: enumType,
      difficultyLevel: diffUpper,
      questionCount: Number(count) || 5,
      ...(lessonContent ? { lessonContent } : {}),
      saveToModule: false,
      createdByRole: 'STUDENT'
    };

    try {
      const response = await apiRequest('/api/v1/activities/generate', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      const formattedQuestions = this.formatQuestionsForRenderer(response, enumType);

      return {
        success: true,
        data: response,
        formattedQuestions
      };
    } catch (error) {
      console.warn('AI Service / Gateway activity generation failed, will use fallback:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Save a student-generated AI practice activity strictly under student_ai_activities
   * (never mixed into Content Creator uploaded activities or Activity Map).
   */
  saveGeneratedModuleActivity({
    activityId = null,
    moduleId = null,
    moduleTitle = '',
    courseId = null,
    courseTitle = '',
    subject = '',
    activityType = 'MCQ',
    difficulty = 'MEDIUM',
    title = '',
    questions = []
  }) {
    if (typeof window === 'undefined' || !Array.isArray(questions) || questions.length === 0) return null;
    const enumType = normalizeActivityEnum(activityType);
    const meta = getQuestionTypeMeta(enumType);
    const record = {
      id: activityId || `student-ai-${Date.now()}`,
      activityId: null,
      source: 'STUDENT_AI',
      createdByRole: 'STUDENT',
      moduleId: moduleId ? Number(moduleId) : null,
      moduleTitle: (moduleTitle || '').trim(),
      courseId: courseId ? Number(courseId) : null,
      courseTitle: (courseTitle || '').trim(),
      subject: (subject || '').trim(),
      activityType: enumType,
      typeLabel: meta.label,
      difficulty: String(difficulty || 'MEDIUM').toUpperCase(),
      title: title || `${moduleTitle || 'Module'} - ${meta.shortLabel}`,
      questions,
      createdAt: new Date().toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem(STUDENT_AI_STORAGE_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      const firstQ = questions[0]?.question || questions[0]?.questionText || '';

      const dupIdx = list.findIndex((item) => {
        const sameMod = record.moduleId && item.moduleId
          ? Number(item.moduleId) === Number(record.moduleId)
          : (record.moduleTitle && item.moduleTitle && item.moduleTitle.toLowerCase() === record.moduleTitle.toLowerCase());
        const sameType = normalizeActivityEnum(item.activityType) === enumType;
        const itemFirstQ = item.questions?.[0]?.question || item.questions?.[0]?.questionText || '';
        return sameMod && sameType && firstQ && itemFirstQ === firstQ;
      });

      if (dupIdx !== -1) {
        list[dupIdx] = { ...list[dupIdx], ...record };
      } else {
        list.unshift(record);
      }

      localStorage.setItem(STUDENT_AI_STORAGE_KEY, JSON.stringify(list));

      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('edugenai_channel');
        ch.postMessage({ type: 'STUDENT_PRACTICE_UPDATED', moduleId: record.moduleId, courseId: record.courseId });
        ch.close();
      }
    } catch (e) {
      console.warn('Could not cache student practice activity locally:', e);
    }

    return record;
  }

  /**
   * Delete one student-generated AI practice activity from localStorage ('student_ai_activities').
   */
  deleteGeneratedModuleActivity(activity, scope = {}) {
    if (typeof window === 'undefined' || !activity) return false;
    try {
      const existing = JSON.parse(localStorage.getItem(STUDENT_AI_STORAGE_KEY) || '[]');
      if (!Array.isArray(existing)) return false;

      const targetId = activity.id ? String(activity.id) : null;
      const targetType = normalizeActivityEnum(activity.activityType || 'MCQ');
      const targetFirstQ = (activity.questions?.[0]?.question || activity.questions?.[0]?.questionText || '').trim().toLowerCase();

      let removed = false;
      const nextList = existing.filter((item) => {
        if (removed) return true;
        if (targetId && item.id && String(item.id) === targetId) {
          removed = true;
          return false;
        }
        const inScope = this.matchesModuleScope(item, scope);
        const sameType = normalizeActivityEnum(item.activityType || 'MCQ') === targetType;
        const itemFirstQ = (item.questions?.[0]?.question || item.questions?.[0]?.questionText || '').trim().toLowerCase();
        if (inScope && sameType && (!targetFirstQ || itemFirstQ === targetFirstQ)) {
          removed = true;
          return false;
        }
        return true;
      });

      if (!removed) return false;

      localStorage.setItem(STUDENT_AI_STORAGE_KEY, JSON.stringify(nextList));
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('edugenai_channel');
        ch.postMessage({
          type: 'STUDENT_PRACTICE_UPDATED',
          moduleId: scope.moduleId || null,
          courseId: scope.courseId || null
        });
        ch.close();
      }
      return true;
    } catch (e) {
      console.warn('Could not delete student practice activity:', e);
      return false;
    }
  }

  /**
   * Clear all student-generated AI practice activities for a specific module.
   */
  clearModuleGeneratedActivities(scope = {}) {
    if (typeof window === 'undefined') return 0;
    try {
      const existing = JSON.parse(localStorage.getItem(STUDENT_AI_STORAGE_KEY) || '[]');
      if (!Array.isArray(existing)) return 0;

      let removedCount = 0;
      const nextList = existing.filter((item) => {
        const match = this.matchesModuleScope(item, scope);
        if (match) removedCount += 1;
        return !match;
      });

      if (removedCount === 0) return 0;

      localStorage.setItem(STUDENT_AI_STORAGE_KEY, JSON.stringify(nextList));
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('edugenai_channel');
        ch.postMessage({
          type: 'STUDENT_PRACTICE_UPDATED',
          moduleId: scope.moduleId || null,
          courseId: scope.courseId || null
        });
        ch.close();
      }
      return removedCount;
    } catch (e) {
      console.warn('Could not clear student practice activities:', e);
      return 0;
    }
  }

  /**
   * Strictly check whether a locally stored activity belongs to a specific Course & Module.
   */
  matchesModuleScope(activity, { moduleId, moduleTitle, courseId, courseTitle }) {
    if (!activity) return false;
    const targetModId = moduleId ? Number(moduleId) : null;
    const actModId = activity.moduleId ? Number(activity.moduleId) : null;

    if (targetModId && actModId) {
      return targetModId === actModId;
    }

    const cleanTargetMod = (moduleTitle || '').trim().toLowerCase();
    const cleanActMod = (activity.moduleTitle || activity.lesson || '').trim().toLowerCase();

    if (cleanTargetMod && cleanActMod && cleanTargetMod === cleanActMod) {
      if (courseId && activity.courseId) {
        return Number(courseId) === Number(activity.courseId);
      }
      if (courseTitle && activity.courseTitle) {
        return courseTitle.trim().toLowerCase() === activity.courseTitle.trim().toLowerCase();
      }
      return true;
    }

    return false;
  }

  /**
   * Determine if a backend activity record was uploaded/published by a Content Creator
   * (excluding any student AI-generated practice or drafts).
   */
  isCreatorPublishedActivity(act) {
    if (!act) return false;
    const status = String(act.status || 'PUBLISHED').toUpperCase();
    if (status !== 'PUBLISHED') return false;
    const role = String(act.createdByRole || '').toUpperCase();
    if (role === 'STUDENT') return false;
    if (!role && String(act.description || '').startsWith('AI-generated ')) {
      return false;
    }
    return true;
  }

  /**
   * Fetch ONLY Content Creator uploaded & published activities for the Student Activity Map.
   * Never reads student AI-generated local practice or student-created records.
   */
  async fetchCreatorModuleActivities({
    moduleId = null,
    moduleIds = [],
    moduleTitle = '',
    courseId = null,
    courseTitle = ''
  }) {
    const targetModuleIds = Array.from(
      new Set(
        [moduleId, ...(Array.isArray(moduleIds) ? moduleIds : [])]
          .filter((id) => id !== null && id !== undefined && id !== '')
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0)
      )
    );
    const queries = targetModuleIds.length > 0
      ? targetModuleIds.map((id) => `/api/v1/activities?moduleId=${id}&creatorOnly=true`)
      : [
        courseId
          ? `/api/v1/activities?courseId=${Number(courseId)}&creatorOnly=true`
          : '/api/v1/activities?creatorOnly=true'
      ];

    let list = [];
    try {
      const responses = await Promise.all(
        queries.map(async (query) => {
          try {
            const resp = await apiRequest(query);
            return Array.isArray(resp) ? resp : [];
          } catch (_) {
            return [];
          }
        })
      );
      list = responses.flat();
    } catch (err) {
      console.warn('Could not load Content Creator activities for map:', err.message);
      return [];
    }

    const uniqueList = Array.from(
      new Map(list.map((item) => [String(item.activityId || item.id || ''), item])).values()
    );
    const creatorSummaries = uniqueList
      .filter((item) => this.isCreatorPublishedActivity(item))
      .filter((item) => {
        const itemModuleId = item.moduleId ? Number(item.moduleId) : null;
        const itemCourseId = item.courseId ? Number(item.courseId) : null;
        const itemCourseTitle = String(item.courseTitle || '').trim().toLowerCase();

        if (targetModuleIds.length > 0) {
          return targetModuleIds.includes(itemModuleId)
            || Boolean(courseId && itemCourseId && itemCourseId === Number(courseId));
        }
        if (courseId && itemCourseId) return itemCourseId === Number(courseId);
        if (courseTitle && itemCourseTitle) {
          return itemCourseTitle === String(courseTitle).trim().toLowerCase();
        }
        return !courseId && !courseTitle;
      });
    if (creatorSummaries.length === 0) return [];

    const details = await Promise.all(
      creatorSummaries.map(async (summary) => {
        const actId = summary.activityId || summary.id;
        if (!actId) return null;
        try {
          const detail = await apiRequest(`/api/v1/activities/${actId}`);
          if (!detail || !this.isCreatorPublishedActivity({ ...summary, ...detail })) {
            return null;
          }
          if (!Array.isArray(detail.questions) || detail.questions.length === 0) {
            return null;
          }
          const enumType = normalizeActivityEnum(detail.activityType || summary.activityType || 'MCQ');
          const meta = getQuestionTypeMeta(enumType);
          const formattedQuestions = this.formatQuestionsForRenderer(detail, enumType);
          if (formattedQuestions.length === 0) return null;

          const computedMarks = formattedQuestions.reduce(
            (sum, q) => sum + (Number(q.points) > 0 ? Number(q.points) : 1),
            0
          );

          return {
            id: Number(actId),
            activityId: Number(actId),
            moduleId: Number(detail.moduleId || summary.moduleId || moduleId || 0),
            courseId: Number(detail.courseId || summary.courseId || courseId || 0) || null,
            moduleTitle: detail.moduleTitle || summary.moduleTitle || moduleTitle,
            courseTitle: detail.courseTitle || summary.courseTitle || courseTitle,
            displayOrder: Number(detail.displayOrder ?? summary.displayOrder ?? 999),
            stageNumber: detail.stageNumber ?? summary.stageNumber ?? null,
            title: detail.title || summary.title || `${moduleTitle || 'Module'} - ${meta.shortLabel}`,
            description: String(detail.description || summary.description || '').replace(/^\s*\[stage\s*[1-5]\]\s*/i, '').trim() || (detail.description || summary.description || ''),
            activityType: enumType,
            typeLabel: meta.label,
            difficulty: String(detail.difficulty || summary.difficulty || 'MEDIUM').toUpperCase(),
            timeLimitMinutes: detail.timeLimitMinutes || summary.timeLimitMinutes || null,
            totalMarks: Number(detail.totalMarks || summary.totalMarks || computedMarks || formattedQuestions.length),
            status: detail.status || summary.status || 'PUBLISHED',
            createdByRole: detail.createdByRole || summary.createdByRole || 'CONTENT_CREATOR',
            questions: formattedQuestions
          };
        } catch (_) {
          return null;
        }
      })
    );

    return details
      .filter(Boolean)
      .sort((a, b) => (a.displayOrder - b.displayOrder) || (a.activityId - b.activityId));
  }

  /**
   * Lightweight summary of Content Creator activity counts per module.
   */
  async fetchCreatorActivitySummary(modules = []) {
    const summaryMap = {};
    if (!Array.isArray(modules) || modules.length === 0) return summaryMap;

    await Promise.all(
      modules.map(async (m) => {
        const mId = m.moduleId || m.id;
        if (!mId) return;
        summaryMap[mId] = { count: 0, types: [] };
        try {
          const list = await apiRequest(`/api/v1/activities?moduleId=${Number(mId)}&creatorOnly=true`);
          if (Array.isArray(list)) {
            list.filter((act) => this.isCreatorPublishedActivity(act)).forEach((act) => {
              const norm = normalizeActivityEnum(act.activityType || 'MCQ');
              summaryMap[mId].count += 1;
              if (!summaryMap[mId].types.includes(norm)) {
                summaryMap[mId].types.push(norm);
              }
            });
          }
        } catch (_) {}
      })
    );

    return summaryMap;
  }

  /**
   * Fetch ONLY student AI-generated practice activities for Notes.jsx practice panel.
   * Content Creator uploaded curriculum activities remain strictly on the Activity Map.
   */
  async fetchModuleActivities({ moduleId = null, moduleTitle = '', courseId = null, courseTitle = '' }) {
    const collected = [];

    try {
      const raw = localStorage.getItem(STUDENT_AI_STORAGE_KEY);
      if (raw) {
        const localList = JSON.parse(raw);
        if (Array.isArray(localList)) {
          localList
            .filter((a) => this.matchesModuleScope(a, { moduleId, moduleTitle, courseId, courseTitle }))
            .forEach((a) => {
              const enumType = normalizeActivityEnum(a.activityType || 'MCQ');
              const meta = getQuestionTypeMeta(enumType);
              const questions = Array.isArray(a.questions)
                ? this.formatQuestionsForRenderer({ title: a.title || moduleTitle, questions: a.questions }, enumType)
                : [];
              if (questions.length > 0) {
                collected.push({
                  id: a.id || `student-ai-${enumType}`,
                  activityId: null,
                  source: 'STUDENT_AI',
                  moduleId: a.moduleId || (moduleId ? Number(moduleId) : null),
                  courseId: a.courseId || (courseId ? Number(courseId) : null),
                  moduleTitle: a.moduleTitle || moduleTitle,
                  courseTitle: a.courseTitle || courseTitle,
                  title: a.title || `${moduleTitle || 'Module'} - ${meta.shortLabel}`,
                  description: a.description || '',
                  activityType: enumType,
                  typeLabel: meta.label,
                  difficulty: String(a.difficulty || 'MEDIUM').toUpperCase(),
                  questions
                });
              }
            });
        }
      }
    } catch (_) {}

    // Deduplicate by (activityType + difficulty + first question text)
    const seenIds = new Set();
    const seenSignatures = new Set();
    const deduped = [];

    for (const act of collected) {
      if (act.id && seenIds.has(String(act.id))) continue;
      const firstQ = (act.questions?.[0]?.question || '').trim().toLowerCase();
      const sig = `${act.activityType}::${act.difficulty}::${firstQ}`;
      if (firstQ && seenSignatures.has(sig)) continue;

      if (act.id) seenIds.add(String(act.id));
      if (firstQ) seenSignatures.add(sig);
      deduped.push(act);
    }

    return deduped;
  }

  /**
   * Lightweight summary per module for Modules.jsx cards:
   * - creatorCount: published Content Creator activities (for Activity Map)
   * - count & types: student AI-generated practice activities (for Practice section)
   */
  async fetchModuleActivitySummary(modules = [], courseId = null, courseTitle = '') {
    const summaryMap = {};
    if (!Array.isArray(modules) || modules.length === 0) return summaryMap;

    modules.forEach((m) => {
      const mId = m.moduleId || m.id;
      if (mId) {
        summaryMap[mId] = { count: 0, types: [], creatorCount: 0, creatorActivities: [] };
      }
    });

    // Backend Content Creator count per module (shown on Activity Map button and stage badges)
    await Promise.all(
      modules.map(async (m) => {
        const mId = m.moduleId || m.id;
        if (!mId) return;
        try {
          const list = await apiRequest(`/api/v1/activities?moduleId=${Number(mId)}&creatorOnly=true`);
          if (Array.isArray(list)) {
            const published = list.filter((act) => this.isCreatorPublishedActivity(act));
            summaryMap[mId].creatorActivities = published;
            summaryMap[mId].creatorCount = published.length;
          }
        } catch (_) {}
      })
    );

    // Student personal AI practice summary (matches Notes.jsx cards)
    try {
      const localList = JSON.parse(localStorage.getItem(STUDENT_AI_STORAGE_KEY) || '[]');
      if (Array.isArray(localList)) {
        modules.forEach((m) => {
          const mId = m.moduleId || m.id;
          const mTitle = m.title || m.name || '';
          const matched = localList.filter((a) =>
            this.matchesModuleScope(a, { moduleId: mId, moduleTitle: mTitle, courseId, courseTitle })
          );
          matched.forEach((a) => {
            const norm = normalizeActivityEnum(a.activityType || 'MCQ');
            summaryMap[mId].count += 1;
            if (!summaryMap[mId].types.includes(norm)) {
              summaryMap[mId].types.push(norm);
            }
          });
        });
      }
    } catch (_) {}

    return summaryMap;
  }

  /**
   * Submit activity attempt to Activity Service
   */
  async submitActivity({ activityId = 1, studentId = null, source = null, generatedActivity = null, answers = [] }) {
    try {
      const payload = {
        activityId: activityId || 1,
        ...(studentId ? { studentId: Number(studentId) } : {}),
        ...(source ? { source } : {}),
        ...(generatedActivity ? { generatedActivity } : {}),
        answers: answers.map((ans, idx) => ({
          questionNumber: idx + 1,
          studentAnswer: typeof ans === 'string' ? ans : JSON.stringify(ans)
        }))
      };

      return await apiRequest('/api/v1/activities/submit', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch (error) {
      console.warn('Activity submission failed:', error.message);
      return null;
    }
  }

  /**
   * Fetch past activity attempt history for student
   */
  async getActivityHistory() {
    try {
      return await apiRequest('/api/v1/activities/history');
    } catch (error) {
      console.warn('Fetch activity history failed:', error.message);
      return [];
    }
  }

  /**
   * Format backend ActivityGenerationResponse OR ActivityDetailResponse questions
   * into unified ActivityRenderer format for all 11 question types
   */
  formatQuestionsForRenderer(activityResponse, enumType) {
    if (!activityResponse || !Array.isArray(activityResponse.questions)) {
      return [];
    }

    const normEnum = normalizeActivityEnum(enumType || activityResponse.activityType || 'MCQ');
    const defaultRendererType = RENDERER_TYPE_MAP[normEnum] || normEnum || 'MCQ';
    const topic = activityResponse.title || 'Lesson Overview';

    return activityResponse.questions.map((rawQ, index) => {
      // If question came from ActivityDetailResponse with metadataJson, merge rich metadata seamlessly
      let q = rawQ;
      if (rawQ && typeof rawQ.metadataJson === 'string' && rawQ.metadataJson.trim()) {
        try {
          const parsedMeta = JSON.parse(rawQ.metadataJson);
          q = { ...parsedMeta, ...rawQ, options: rawQ.options?.length ? rawQ.options : parsedMeta.options };
        } catch (_) {}
      }

      // If already in renderer format and has activityType + question, normalize and preserve all fields
      const rawQType = q.activityType || normEnum;
      const qActType = RENDERER_TYPE_MAP[normalizeActivityEnum(rawQType)] || RENDERER_TYPE_MAP[rawQType] || defaultRendererType;

      const options = Array.isArray(q.options) && q.options.length > 0
        ? q.options.map((o) => {
            if (typeof o === 'string') return o;
            return o.optionText || o.text || String(o);
          })
        : (qActType === 'TRUE_FALSE' ? ['True', 'False'] : []);

      // Determine correct answer from flat field, options, fillBlanks, or essay rubric
      let correctAnswer = q.correctAnswer || q.expectedAnswer || q.answer;
      if (!correctAnswer && Array.isArray(q.options)) {
        const correctOpt = q.options.find((o) => o && (o.correct === true || o.isCorrect === true));
        if (correctOpt) {
          correctAnswer = typeof correctOpt === 'string' ? correctOpt : (correctOpt.optionText || correctOpt.text);
        }
      }
      if (!correctAnswer && Array.isArray(q.fillBlanks) && q.fillBlanks.length > 0) {
        correctAnswer = q.fillBlanks[0].correctAnswer;
      }
      if (!correctAnswer && q.essay && q.essay.gradingRubric) {
        correctAnswer = q.essay.gradingRubric;
      }
      if (!correctAnswer && q.correctRegion) {
        correctAnswer = q.correctRegion;
      }
      if (!correctAnswer && options.length > 0) {
        correctAnswer = options[0];
      }

      // Question text & blank normalization
      let questionText = q.questionText || q.question || `Question ${index + 1}`;
      if (qActType === 'FILL_BLANKS' && !questionText.includes('______')) {
        if (questionText.includes('___')) {
          questionText = questionText.replace(/_{3,}/g, '______');
        } else if (questionText.includes('[blank]')) {
          questionText = questionText.replace('[blank]', '______');
        } else {
          questionText = `${questionText} ______`;
        }
      }

      // MATCH_FOLLOWING: extract leftItems, rightItems, matchingAnswers (from AI response OR DB matchingPairs)
      let leftItems = Array.isArray(q.leftItems) && q.leftItems.length > 0 ? q.leftItems : null;
      let rightItems = Array.isArray(q.rightItems) && q.rightItems.length > 0 ? q.rightItems : null;
      let matchingAnswers = q.matchingAnswers || q.answers || null;

      if (qActType === 'MATCH_FOLLOWING') {
        if ((!leftItems || !rightItems) && Array.isArray(q.matchingPairs) && q.matchingPairs.length > 0) {
          leftItems = [];
          rightItems = [];
          matchingAnswers = {};
          q.matchingPairs.forEach((pair, pIdx) => {
            const lId = String(pIdx + 1);
            const rId = String.fromCharCode(65 + pIdx);
            leftItems.push({ id: lId, text: pair.leftItem });
            rightItems.push({ id: rId, text: pair.rightItem });
            matchingAnswers[lId] = rId;
          });
        } else if ((!leftItems || !rightItems) && Array.isArray(q.items) && q.items.length > 0 && q.items[0]?.category) {
          // Convert legacy category items into matching pairs
          leftItems = [];
          rightItems = [];
          matchingAnswers = {};
          q.items.forEach((itm, pIdx) => {
            const lId = String(pIdx + 1);
            const rId = String.fromCharCode(65 + pIdx);
            leftItems.push({ id: lId, text: itm.name || itm.text });
            rightItems.push({ id: rId, text: itm.category });
            matchingAnswers[lId] = rId;
          });
        }

        if (!leftItems || !rightItems || leftItems.length === 0) {
          leftItems = [
            { id: '1', text: `${topic} Core Term` },
            { id: '2', text: `Key Function` },
            { id: '3', text: `Practical Example` }
          ];
          rightItems = [
            { id: 'A', text: `Fundamental definition in ${topic}` },
            { id: 'B', text: `How the concept operates` },
            { id: 'C', text: `Everyday observation of ${topic}` }
          ];
          matchingAnswers = { '1': 'A', '2': 'B', '3': 'C' };
        }
      }

      // SORTING: categories & items
      let sortMode = q.sortMode || null;
      let categories = Array.isArray(q.categories) && q.categories.length > 0 ? q.categories : null;
      let items = Array.isArray(q.items) && q.items.length > 0 ? q.items : null;

      if (qActType === 'SORTING') {
        if (q.correctGroups && typeof q.correctGroups === 'object' && Object.keys(q.correctGroups).length > 0) {
          categories = Object.keys(q.correctGroups);
          items = [];
          Object.entries(q.correctGroups).forEach(([cat, grpItems]) => {
            if (Array.isArray(grpItems)) {
              grpItems.forEach((g) => {
                items.push({ name: String(g), category: cat, icon: 'twemoji:sparkles' });
              });
            }
          });
          sortMode = 'category';
        } else if ((!items || items.length === 0) && Array.isArray(q.dragItems) && q.dragItems.length > 0 && Array.isArray(q.dropZones) && q.dropZones.length > 0) {
          categories = q.dropZones.map((z) => z.zoneLabel);
          const zoneMap = {};
          q.dropZones.forEach((z) => { zoneMap[z.zoneId] = z.zoneLabel; });
          const itemZone = {};
          (q.dragMappings || []).forEach((m) => { itemZone[m.dragItemId] = zoneMap[m.dropZoneId]; });
          items = q.dragItems.map((di) => ({
            name: di.itemText,
            category: itemZone[di.itemId] || categories[0],
            icon: 'twemoji:sparkles'
          }));
          sortMode = 'category';
        } else if (Array.isArray(items) && items.length > 0 && categories && categories.length > 0) {
          items = items.map((itm, iIdx) => {
            if (typeof itm === 'string') {
              return { name: itm, category: categories[iIdx % categories.length], icon: 'twemoji:sparkles' };
            }
            return {
              name: itm.name || itm.text || `Item ${iIdx + 1}`,
              category: itm.category || itm.target || categories[0],
              icon: itm.icon || 'twemoji:sparkles'
            };
          });
          sortMode = 'category';
        } else if (Array.isArray(q.sortingItems) && q.sortingItems.length > 0) {
          sortMode = 'sequence';
        } else if (Array.isArray(q.correctOrder) && q.correctOrder.length > 0) {
          sortMode = 'sequence';
        } else {
          categories = [`Primary ${topic}`, `Supporting Examples`];
          items = [
            { name: `${topic} Principle 1`, category: categories[0], icon: 'twemoji:star' },
            { name: `${topic} Principle 2`, category: categories[0], icon: 'twemoji:sparkles' },
            { name: `Applied Example 1`, category: categories[1], icon: 'twemoji:deciduous-tree' },
            { name: `Applied Example 2`, category: categories[1], icon: 'twemoji:cloud' }
          ];
          sortMode = 'category';
        }
      }

      // DRAG_DROP: support Content Creator dragItems/dropZones/dragMappings (zone matching) OR sequence ordering
      let itemsToOrder = null;
      if (qActType === 'DRAG_DROP' && (!items || items.length === 0) && Array.isArray(q.dragItems) && q.dragItems.length > 0 && Array.isArray(q.dropZones) && q.dropZones.length > 0) {
        categories = Array.from(new Set(q.dropZones.map((z) => z.zoneLabel).filter(Boolean)));
        const zoneMap = {};
        q.dropZones.forEach((z) => { zoneMap[z.zoneId] = z.zoneLabel; });
        const itemZone = {};
        (q.dragMappings || []).forEach((m) => { itemZone[m.dragItemId] = zoneMap[m.dropZoneId]; });
        items = q.dragItems.map((di, dIdx) => ({
          name: di.itemText || `Item ${dIdx + 1}`,
          category: itemZone[di.itemId] || categories[dIdx % Math.max(1, categories.length)] || 'Drop Zone',
          icon: 'twemoji:puzzle-piece'
        }));
        sortMode = 'category';
      } else if (Array.isArray(q.itemsToOrder) && q.itemsToOrder.length > 0) {
        itemsToOrder = q.itemsToOrder;
      } else if (Array.isArray(q.correctOrder) && q.correctOrder.length > 0) {
        itemsToOrder = q.correctOrder;
      } else if (Array.isArray(q.sortingItems) && q.sortingItems.length > 0) {
        itemsToOrder = [...q.sortingItems]
          .sort((a, b) => (a.correctOrder || 0) - (b.correctOrder || 0))
          .map((s) => s.itemText);
      } else if (qActType === 'DRAG_DROP' && (!categories || categories.length === 0)) {
        itemsToOrder = options.length > 0 ? options : [
          `Identify key elements of ${topic}`,
          `Connect main relationships`,
          `Apply the concept step by step`,
          `Review and verify the outcome`
        ];
      }

      // HOTSPOT: imageUrl, imageDescription, correctRegion, regions
      const imageUrl = q.imageUrl || (qActType === 'HOTSPOT'
        ? 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=800&q=80'
        : null);
      let regions = Array.isArray(q.regions) && q.regions.length > 0 ? q.regions : null;
      if (!regions && Array.isArray(q.hotspotRegions) && q.hotspotRegions.length > 0) {
        regions = q.hotspotRegions.map((hr, rIdx) => ({
          id: `hr-${hr.regionId || rIdx}`,
          label: hr.label || `Target Zone ${rIdx + 1}`,
          x: hr.xCoordinate ?? 0,
          y: hr.yCoordinate ?? 0,
          width: hr.width ?? 100,
          height: hr.height ?? 100,
          isCoordinateBox: !hr.label,
          isCorrect: true
        }));
      }

      // Essay / Rubric extraction for Content Creator open-ended types
      const minWordCount = q.essay?.minWordCount ?? q.minWordCount ?? null;
      const maxWordCount = q.essay?.maxWordCount ?? q.maxWordCount ?? null;
      const derivedKeywords =
        Array.isArray(q.keywords) && q.keywords.length > 0
          ? q.keywords
          : extractKeywordsFromRubric(q.essay?.gradingRubric || correctAnswer);

      // Optional passage field
      const passage = q.passage || null;

      const meta = getQuestionTypeMeta(normEnum);
      const parsedPoints = q.points !== undefined && q.points !== null && Number(q.points) > 0
        ? Number(q.points)
        : 2;

      return {
        id: q.questionId || q.id || index + 100,
        activityType: qActType,
        rawActivityType: normEnum,
        typeLabel: meta.label,
        question: questionText,
        instruction: q.instruction || q.instructions || '',
        scenario: q.scenario || null,
        keywords: derivedKeywords,
        solutionSteps: Array.isArray(q.solutionSteps) ? q.solutionSteps : [],
        icon: q.icon || meta.icon || 'twemoji:sparkles',
        options,
        correctAnswer: correctAnswer || options[0] || 'Correct',
        expectedAnswer: q.expectedAnswer || q.essay?.gradingRubric || correctAnswer || null,
        minWordCount,
        maxWordCount,
        leftItems,
        rightItems,
        matchingAnswers,
        sortMode,
        categories,
        items,
        itemsToOrder,
        imageUrl,
        imageDescription: q.imageDescription || null,
        correctRegion: q.correctRegion || null,
        regions,
        passage,
        timeLimitSeconds: q.timeLimitSeconds || null,
        correctFeedback: q.correctFeedback || q.feedback || 'Great job! That is correct!',
        incorrectFeedback: q.incorrectFeedback || (correctAnswer ? `The expected answer is "${correctAnswer}".` : 'Review the lesson and try again!'),
        points: parsedPoints
      };
    });
  }
}

export const aiService = new AIService();
export default aiService;
>>>>>>> Stashed changes
