import { apiRequest } from './api';
import { normalizeActivityEnum } from './AIService';
import { resolveStudentUserId } from './EnrollmentService';

const ANALYSIS_TIMEOUT_MS = 2500;

const parseMatchingAnswerSummary = (rawSummary = '') => {
  const result = {};
  if (!rawSummary || typeof rawSummary !== 'string') return result;
  rawSummary
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      const arrowSplit = part.split(/→|->/).map((s) => s.trim());
      if (arrowSplit.length >= 2 && arrowSplit[0]) {
        result[arrowSplit[0]] = arrowSplit.slice(1).join(' -> ');
      }
    });
  return result;
};

const parseSortingPlacementsSummary = (rawSummary = '') => {
  const result = {};
  if (!rawSummary || typeof rawSummary !== 'string') return result;
  rawSummary
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      const arrowSplit = part.split(/→|->/).map((s) => s.trim());
      if (arrowSplit.length >= 2 && arrowSplit[0]) {
        result[arrowSplit[0]] = arrowSplit.slice(1).join(' -> ');
      }
    });
  return result;
};

const parseSequenceSummary = (rawSummary = '') => {
  if (!rawSummary || typeof rawSummary !== 'string') return [];
  return rawSummary
    .split(/→|->/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const mapAnalysisQuestionType = (question, fallbackType) => {
  const raw = question?.rawActivityType || question?.activityType || fallbackType || 'MCQ';
  const norm = normalizeActivityEnum(raw);
  if (norm === 'SORTING' && Array.isArray(question?.items) && question.items.length > 0) {
    return 'DRAG_DROP';
  }
  if (norm === 'DRAG_DROP' && (!question?.items || question.items.length === 0)) {
    return 'SORTING';
  }
  return norm;
};

export const buildQuestionAnalysisItem = (question = {}, historyItem = {}, idx = 0, fallbackType = 'MCQ') => {
  const qType = mapAnalysisQuestionType(question, fallbackType);
  const maxMarks = Number(question?.points) > 0 ? Number(question.points) : 2;
  const rawAnswer = historyItem?.studentAnswer && historyItem.studentAnswer !== 'N/A'
    ? String(historyItem.studentAnswer)
    : '';

  const item = {
    questionNumber: idx + 1,
    questionType: qType,
    maxMarks
  };

  if (qType === 'MATCHING') {
    const rightTextById = {};
    (question.rightItems || []).forEach((r) => {
      rightTextById[String(r.id)] = r.text;
    });
    const correctPairs = {};
    (question.leftItems || []).forEach((l) => {
      const expectedRightId = question.matchingAnswers?.[String(l.id)];
      if (l.text && expectedRightId && rightTextById[String(expectedRightId)]) {
        correctPairs[String(l.text)] = String(rightTextById[String(expectedRightId)]);
      }
    });
    item.correctMatchingAnswers = Object.keys(correctPairs).length > 0 ? correctPairs : { Concept: 'Match' };
    item.studentMatchingAnswers = parseMatchingAnswerSummary(rawAnswer);
    return item;
  }

  if (qType === 'DRAG_DROP') {
    const placements = {};
    (question.items || []).forEach((itm) => {
      if (itm?.name && itm?.category) {
        placements[String(itm.name)] = String(itm.category);
      }
    });
    item.correctPlacements = Object.keys(placements).length > 0 ? placements : { Item: 'Group' };
    item.studentPlacements = parseSortingPlacementsSummary(rawAnswer);
    return item;
  }

  if (qType === 'SORTING') {
    const seq = Array.isArray(question.itemsToOrder) && question.itemsToOrder.length > 0
      ? question.itemsToOrder.map(String)
      : ['Step 1', 'Step 2'];
    item.correctSequence = seq;
    item.studentSequence = parseSequenceSummary(rawAnswer);
    return item;
  }

  if (qType === 'HOTSPOT') {
    const expectedHotspot = String(question.correctRegion || question.correctAnswer || 'target-region');
    item.correctHotspotId = expectedHotspot;
    item.studentHotspotId = rawAnswer ? (historyItem?.isCorrect ? expectedHotspot : rawAnswer) : '';
    return item;
  }

  if (qType === 'FILL_BLANK' || qType === 'SHORT_ANSWER') {
    const expected = String(question.correctAnswer || question.expectedAnswer || 'Answer');
    const accepted = Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length > 0
      ? question.acceptedAnswers.map(String)
      : [expected];
    if (historyItem?.isCorrect && rawAnswer && !accepted.some((a) => a.toLowerCase() === rawAnswer.toLowerCase())) {
      accepted.push(rawAnswer);
    }
    item.studentAnswer = rawAnswer;
    item.correctAnswer = expected;
    item.acceptedAnswers = accepted;
    return item;
  }

  if (qType === 'PROBLEM_SOLVING' || qType === 'APPLICATION_BASED') {
    item.studentAnswer = rawAnswer;
    item.rubricMarks = historyItem?.isCorrect ? maxMarks : 0;
    item.evaluationFeedback = historyItem?.isCorrect
      ? (question.correctFeedback || 'Rubric criteria satisfied.')
      : 'Include more key concepts and supporting explanation.';
    item.manualReviewRequired = false;
    return item;
  }

  if (qType === 'POLL') {
    item.studentAnswer = rawAnswer;
    return item;
  }

  // MCQ / TRUE_FALSE
  item.studentAnswer = rawAnswer;
  item.correctAnswer = String(question.correctAnswer || question.expectedAnswer || 'Correct');
  return item;
};

/**
 * Analyze student activity answers via API Gateway (:8087) -> Answer Analysis Service (:8091)
 * which forwards verified scores directly to Progress Tracking Service (:8088).
 */
export async function analyzeActivityAnswers({
  user,
  activityId = null,
  activityType = 'MCQ',
  source = 'CORE_MAP',
  subjectName = 'General',
  courseId = null,
  moduleId = null,
  levelNumber = 1,
  totalLevels = 1,
  timeSpentMins = 1,
  starsEarned = null,
  syncProgress = true,
  questions = [],
  answerHistory = []
}) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return null;
  }

  const studentId = resolveStudentUserId(user);
  const resolvedActivityId = Number(activityId) > 0 ? Number(activityId) : Date.now();
  const payload = {
    activityId: resolvedActivityId,
    attemptId: Date.now(),
    studentId,
    activityType: normalizeActivityEnum(activityType),
    source,
    subjectName: subjectName || 'General',
    ...(courseId ? { courseId: Number(courseId) } : {}),
    ...(moduleId ? { moduleId: Number(moduleId) } : {}),
    levelNumber: Number(levelNumber || 1),
    totalLevels: Number(totalLevels || 1),
    timeSpentMins: Math.max(1, Number(timeSpentMins || 1)),
    ...(starsEarned !== null && starsEarned !== undefined ? { starsEarned: Number(starsEarned) } : {}),
    syncProgress: Boolean(syncProgress),
    questions: questions.map((q, idx) =>
      buildQuestionAnalysisItem(q, answerHistory[idx] || {}, idx, activityType)
    )
  };

  try {
    const requestPromise = apiRequest('/api/answer-analysis/analyze', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Answer analysis request timed out')), ANALYSIS_TIMEOUT_MS)
    );
    return await Promise.race([requestPromise, timeoutPromise]);
  } catch (err) {
    console.warn('Answer Analysis Service unreachable, continuing with client score:', err.message);
    return null;
  }
}

export default {
  analyzeActivityAnswers,
  buildQuestionAnalysisItem
};
