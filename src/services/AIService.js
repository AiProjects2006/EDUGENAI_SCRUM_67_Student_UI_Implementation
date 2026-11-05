import { apiRequest } from './api';

// Map UI names to ActivityType enum understood by Activity Service
export const TYPE_MAP = {
  'Multiple Choice Questions (MCQ)': 'MCQ',
  'Quiz': 'QUIZ',
  'True/False': 'TRUE_FALSE',
  'Structured Essay': 'ESSAY',
  'Fill in the Blanks': 'FILL_BLANK',
  'Match the Following': 'MATCHING',
  'Sorting': 'SORTING',
  'Drag and Drop': 'DRAG_DROP',
  'Poll': 'POLL',
  'Short Answer': 'SHORT_ANSWER',
  'Hotspot Activity': 'HOTSPOT',
  'Problem Solving Exercise': 'PROBLEM_SOLVING',
  'Application-Based Questions': 'APPLICATION_BASED',
  'Timed Quiz': 'TIMED_QUIZ',
  'Challenge Quiz': 'CHALLENGE_QUIZ'
};

// Map backend enum to frontend renderer component types
export const RENDERER_TYPE_MAP = {
  'MCQ': 'MCQ',
  'QUIZ': 'QUIZ',
  'TRUE_FALSE': 'TRUE_FALSE',
  'ESSAY': 'STRUCTURED_ESSAY',
  'STRUCTURED_ESSAY': 'STRUCTURED_ESSAY',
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
  'APPLICATION': 'APPLICATION',
  'TIMED_QUIZ': 'TIMED_QUIZ',
  'CHALLENGE_QUIZ': 'CHALLENGE_QUIZ'
};

export const QUESTION_TYPE_META = {
  MCQ: { label: 'Multiple Choice (MCQ)', shortLabel: 'MCQ', icon: 'twemoji:question-mark', color: '#3b82f6' },
  QUIZ: { label: 'Quiz', shortLabel: 'Quiz', icon: 'twemoji:clipboard', color: '#6366f1' },
  TRUE_FALSE: { label: 'True / False', shortLabel: 'True/False', icon: 'twemoji:check-mark-button', color: '#10b981' },
  ESSAY: { label: 'Structured Essay', shortLabel: 'Essay', icon: 'twemoji:open-book', color: '#8b5cf6' },
  STRUCTURED_ESSAY: { label: 'Structured Essay', shortLabel: 'Essay', icon: 'twemoji:open-book', color: '#8b5cf6' },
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
  APPLICATION: { label: 'Application Scenario', shortLabel: 'Application', icon: 'twemoji:light-bulb', color: '#22c55e' },
  TIMED_QUIZ: { label: 'Timed Quiz', shortLabel: 'Timed Quiz', icon: 'twemoji:stopwatch', color: '#f43f5e' },
  CHALLENGE_QUIZ: { label: 'Challenge Quiz', shortLabel: 'Challenge', icon: 'twemoji:trophy', color: '#eab308' }
};

export const normalizeActivityEnum = (rawType) => {
  if (!rawType) return 'MCQ';
  if (TYPE_MAP[rawType]) return TYPE_MAP[rawType];
  const upper = String(rawType).trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (upper === 'FILL_IN_THE_BLANKS' || upper === 'FILL_BLANKS') return 'FILL_BLANK';
  if (upper === 'MATCH_THE_FOLLOWING' || upper === 'MATCH_FOLLOWING') return 'MATCHING';
  if (upper === 'STRUCTURED_ESSAY') return 'ESSAY';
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

class AIService {
  /**
   * Request AI-generated activity through API Gateway / Activity Service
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
    lessonContent = null,
    saveToModule = true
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
      saveToModule: Boolean(moduleId && saveToModule)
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
   * Save or update a generated/published activity in localStorage & notify open tabs
   * so it stays visible inside the Course & Module even offline or across tabs.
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
      id: activityId || `local-${Date.now()}`,
      activityId: activityId || null,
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
      const existing = JSON.parse(localStorage.getItem('published_activities') || '[]');
      const list = Array.isArray(existing) ? existing : [];
      const firstQ = questions[0]?.question || questions[0]?.questionText || '';

      const dupIdx = list.findIndex((item) => {
        if (record.activityId && item.activityId && Number(item.activityId) === Number(record.activityId)) {
          return true;
        }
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

      localStorage.setItem('published_activities', JSON.stringify(list));

      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('edugenai_channel');
        ch.postMessage({ type: 'ACTIVITY_PUBLISHED', moduleId: record.moduleId, courseId: record.courseId });
        ch.close();
      }
    } catch (e) {
      console.warn('Could not cache generated activity locally:', e);
    }

    return record;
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
   * Fetch ALL generated & published activities (across all question types) for a specific Course & Module.
   */
  async fetchModuleActivities({ moduleId = null, moduleTitle = '', courseId = null, courseTitle = '' }) {
    const collected = [];

    // 1. Fetch persisted activities for this moduleId from Activity Service
    if (moduleId) {
      try {
        const list = await apiRequest(`/api/v1/activities?moduleId=${Number(moduleId)}`);
        if (Array.isArray(list) && list.length > 0) {
          const details = await Promise.all(
            list.map(async (summary) => {
              const actId = summary.activityId || summary.id;
              if (!actId) return null;
              try {
                const detail = await apiRequest(`/api/v1/activities/${actId}`);
                if (!detail || !Array.isArray(detail.questions) || detail.questions.length === 0) {
                  return null;
                }
                const enumType = normalizeActivityEnum(detail.activityType || summary.activityType || 'MCQ');
                const meta = getQuestionTypeMeta(enumType);
                const formattedQuestions = this.formatQuestionsForRenderer(detail, enumType);
                if (formattedQuestions.length === 0) return null;

                return {
                  id: actId,
                  activityId: actId,
                  moduleId: Number(detail.moduleId || summary.moduleId || moduleId),
                  courseId: courseId ? Number(courseId) : null,
                  moduleTitle,
                  courseTitle,
                  title: detail.title || summary.title || `${moduleTitle || 'Module'} - ${meta.shortLabel}`,
                  description: detail.description || summary.description || '',
                  activityType: enumType,
                  typeLabel: meta.label,
                  difficulty: String(detail.difficulty || summary.difficulty || 'MEDIUM').toUpperCase(),
                  timeLimitMinutes: detail.timeLimitMinutes || summary.timeLimitMinutes || null,
                  totalMarks: detail.totalMarks || summary.totalMarks || formattedQuestions.length * 2,
                  status: detail.status || summary.status || 'PUBLISHED',
                  questions: formattedQuestions
                };
              } catch (_) {
                return null;
              }
            })
          );

          details.filter(Boolean).forEach((item) => collected.push(item));
        }
      } catch (err) {
        console.warn('Could not load module activities from backend:', err.message);
      }
    }

    // 2. Merge locally published / student-generated activities scoped strictly to this module
    try {
      const raw = localStorage.getItem('published_activities');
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
                  id: a.activityId || a.id || `local-${enumType}`,
                  activityId: a.activityId || null,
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

    // 3. Deduplicate by activityId or (activityType + first question text)
    const seenIds = new Set();
    const seenSignatures = new Set();
    const deduped = [];

    for (const act of collected) {
      if (act.activityId && seenIds.has(String(act.activityId))) continue;
      const firstQ = (act.questions?.[0]?.question || '').trim().toLowerCase();
      const sig = `${act.activityType}::${act.difficulty}::${firstQ}`;
      if (firstQ && seenSignatures.has(sig)) continue;

      if (act.activityId) seenIds.add(String(act.activityId));
      if (firstQ) seenSignatures.add(sig);
      deduped.push(act);
    }

    return deduped;
  }

  /**
   * Lightweight summary of activity counts & question types per module for Modules.jsx cards
   */
  async fetchModuleActivitySummary(modules = [], courseId = null, courseTitle = '') {
    const summaryMap = {};
    if (!Array.isArray(modules) || modules.length === 0) return summaryMap;

    modules.forEach((m) => {
      const mId = m.moduleId || m.id;
      if (mId) {
        summaryMap[mId] = { count: 0, types: [] };
      }
    });

    // Backend summary per module
    await Promise.all(
      modules.map(async (m) => {
        const mId = m.moduleId || m.id;
        if (!mId) return;
        try {
          const list = await apiRequest(`/api/v1/activities?moduleId=${Number(mId)}`);
          if (Array.isArray(list)) {
            list.forEach((act) => {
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

    // Merge localStorage summary for offline/instant updates
    try {
      const localList = JSON.parse(localStorage.getItem('published_activities') || '[]');
      if (Array.isArray(localList)) {
        modules.forEach((m) => {
          const mId = m.moduleId || m.id;
          const mTitle = m.title || m.name || '';
          const matched = localList.filter((a) =>
            this.matchesModuleScope(a, { moduleId: mId, moduleTitle: mTitle, courseId, courseTitle })
          );
          matched.forEach((a) => {
            const norm = normalizeActivityEnum(a.activityType || 'MCQ');
            if (!summaryMap[mId].types.includes(norm)) {
              summaryMap[mId].types.push(norm);
              summaryMap[mId].count += 1;
            } else if (summaryMap[mId].count === 0) {
              summaryMap[mId].count += 1;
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
  async submitActivity({ activityId = 1, generatedActivity, answers = [] }) {
    try {
      const payload = {
        activityId: activityId || 1,
        generatedActivity: generatedActivity,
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
   * into unified ActivityRenderer format for all 15 question types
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

      // DRAG_DROP (or sequence SORTING): itemsToOrder
      let itemsToOrder = null;
      if (Array.isArray(q.itemsToOrder) && q.itemsToOrder.length > 0) {
        itemsToOrder = q.itemsToOrder;
      } else if (Array.isArray(q.correctOrder) && q.correctOrder.length > 0) {
        itemsToOrder = q.correctOrder;
      } else if (Array.isArray(q.sortingItems) && q.sortingItems.length > 0) {
        itemsToOrder = [...q.sortingItems]
          .sort((a, b) => (a.correctOrder || 0) - (b.correctOrder || 0))
          .map((s) => s.itemText);
      } else if (qActType === 'DRAG_DROP') {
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
          label: `Target Zone ${rIdx + 1}`,
          x: hr.xCoordinate ?? 50,
          y: hr.yCoordinate ?? 50,
          width: hr.width ?? 25,
          height: hr.height ?? 18,
          isCorrect: true
        }));
      }

      // Structured Essay passage
      const passage = q.passage || (qActType === 'STRUCTURED_ESSAY'
        ? `${topic} introduces core concepts, definitions, and real-world examples. Read the question carefully and explain your reasoning clearly.`
        : null);

      const meta = getQuestionTypeMeta(qActType);

      return {
        id: q.questionId || q.id || index + 100,
        activityType: qActType,
        question: questionText,
        instruction: q.instruction || q.instructions || '',
        scenario: q.scenario || null,
        keywords: Array.isArray(q.keywords) ? q.keywords : [],
        solutionSteps: Array.isArray(q.solutionSteps) ? q.solutionSteps : [],
        icon: q.icon || meta.icon || 'twemoji:sparkles',
        options,
        correctAnswer: correctAnswer || (qActType === 'STRUCTURED_ESSAY' ? 'Any' : (options[0] || 'Correct')),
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
        timeLimitSeconds: q.timeLimitSeconds || (qActType === 'TIMED_QUIZ' ? 20 : null),
        correctFeedback: q.correctFeedback || q.feedback || 'Great job! That is correct!',
        incorrectFeedback: q.incorrectFeedback || (correctAnswer ? `The expected answer is "${correctAnswer}".` : 'Review the lesson and try again!'),
        points: q.points || 2
      };
    });
  }
}

export const aiService = new AIService();
export default aiService;
