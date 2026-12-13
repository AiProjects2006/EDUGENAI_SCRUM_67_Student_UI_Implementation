import { apiRequest } from './api';
import { resolveStudentUserId } from './EnrollmentService';

const unwrap = (res) => {
  if (res && typeof res === 'object' && 'data' in res && ('success' in res || 'message' in res)) {
    return res.data;
  }
  return res;
};

export const fetchStudentProgressSummary = async (user) => {
  const userId = resolveStudentUserId(user);
  const res = await apiRequest(`/api/v1/progress/summary/user/${userId}`);
  return unwrap(res);
};

/**
 * Fetch the progress roll-up for one course through the API Gateway.
 * The Progress Tracking Service returns module completion and the overall
 * course percentage; the Student UI combines that with its five Activity Map
 * stages to render course-scoped batches.
 */
export const fetchStudentCourseProgress = async (courseId, user) => {
  const numericCourseId = Number(courseId);
  if (!Number.isFinite(numericCourseId) || numericCourseId <= 0) return null;
  const userId = resolveStudentUserId(user);
  const res = await apiRequest(`/api/v1/progress/courses/${numericCourseId}/user/${userId}`);
  return unwrap(res);
};

export const fetchStudentBadges = async (user) => {
  const userId = resolveStudentUserId(user);
  const res = await apiRequest(`/api/v1/progress/badges/user/${userId}`);
  return unwrap(res);
};

export const fetchStudentModuleLevels = async (moduleId, user) => {
  if (!moduleId) return [];
  const userId = resolveStudentUserId(user);
  const res = await apiRequest(`/api/v1/progress/modules/${Number(moduleId)}/user/${userId}/levels`);
  const data = unwrap(res);
  return Array.isArray(data) ? data : [];
};

export const fetchStudentActivityHistory = async (user, { type = null, subject = null, limit = 50 } = {}) => {
  const userId = resolveStudentUserId(user);
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (subject) params.set('subject', subject);
  if (limit) params.set('limit', String(limit));
  const qs = params.toString();
  const res = await apiRequest(`/api/v1/progress/activities/user/${userId}${qs ? `?${qs}` : ''}`);
  const data = unwrap(res);
  return Array.isArray(data) ? data : [];
};

export const submitMapLevelComplete = async (user, payload) => {
  const userId = resolveStudentUserId(user);
  return await apiRequest('/api/v1/progress/activity-map/level-complete', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      courseId: Number(payload.courseId || 1),
      moduleId: Number(payload.moduleId || 1),
      levelNumber: Number(payload.levelNumber || 1),
      isBossLevel: Boolean(payload.isBossLevel),
      totalLevels: Number(payload.totalLevels || 1),
      totalModules: payload.totalModules ? Number(payload.totalModules) : undefined,
      totalCourses: payload.totalCourses ? Number(payload.totalCourses) : undefined,
      subjectName: payload.subjectName || 'Mathematics',
      scorePercentage: Number(payload.scorePercentage ?? 0),
      timeSpentMins: Math.max(1, Number(payload.timeSpentMins || 1))
    })
  });
};

export const submitPracticeActivityProgress = async (user, payload) => {
  const userId = resolveStudentUserId(user);
  return await apiRequest('/api/v1/progress/record', {
    method: 'POST',
    body: JSON.stringify({
      userId,
      activityId: Number(payload.activityId || Date.now()),
      subjectName: payload.subjectName || 'Mathematics',
      scorePercentage: Number(payload.scorePercentage ?? 0),
      starsEarned: Number(payload.starsEarned ?? 0),
      timeSpentMins: Math.max(1, Number(payload.timeSpentMins || 1))
    })
  });
};

export default {
  fetchStudentProgressSummary,
  fetchStudentCourseProgress,
  fetchStudentBadges,
  fetchStudentModuleLevels,
  fetchStudentActivityHistory,
  submitMapLevelComplete,
  submitPracticeActivityProgress
};
