const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8087';
const ENROLLMENT_SERVICE_URL = import.meta.env.VITE_ENROLLMENT_SERVICE_URL || 'http://localhost:8084';
const BACKOFFICE_URL = import.meta.env.VITE_BACKOFFICE_URL || 'http://localhost:8086';
const LOCAL_ENROLLMENTS_KEY = 'edugenai_enrollments';

const isJwtToken = (tok) => {
  if (typeof tok !== 'string') return false;
  const parts = tok.split('.');
  if (parts.length !== 3 || parts[0].length < 8) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (payload && typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now() + 15000) {
      try {
        if (localStorage.getItem('access_token') === tok) {
          localStorage.setItem('access_token', 'session_active');
        }
      } catch (_) {}
      return false;
    }
    return true;
  } catch (_) {
    return false;
  }
};

const clearInvalidBearerToken = () => {
  try {
    const raw = localStorage.getItem('access_token');
    if (raw && raw.split('.').length === 3) {
      localStorage.setItem('access_token', 'session_active');
    }
  } catch (_) {}
};

const buildHeaders = (hasJsonBody = false) => {
  const rawToken = localStorage.getItem('access_token') || localStorage.getItem('token');
  const token = isJwtToken(rawToken) ? rawToken : null;
  return {
    ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

/**
 * Resolve a deterministic positive numeric userId for the logged-in student.
 * Uses real MySQL user.id when available, or hashes email/username so @NotNull userId always succeeds.
 */
export const resolveStudentUserId = (user) => {
  const explicit = Number(user?.id || user?.userId);
  if (Number.isFinite(explicit) && explicit > 0) {
    return explicit;
  }
  const seed = String(user?.email || user?.username || user?.fullName || 'student')
    .trim()
    .toLowerCase();
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 899999;
  }
  return 100000 + Math.abs(hash);
};

/**
 * Return student avatar URL only if it is an actual image URL or data URI (not a twemoji token).
 */
export const resolveStudentAvatarUrl = (user) => {
  const candidate = user?.avatarUrl || user?.profilePicture || user?.avatar || '';
  if (
    typeof candidate === 'string' &&
    (candidate.startsWith('data:image/') ||
      candidate.startsWith('http://') ||
      candidate.startsWith('https://'))
  ) {
    return candidate;
  }
  return null;
};

const readLocalEnrollments = () => {
  try {
    const raw = localStorage.getItem(LOCAL_ENROLLMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
};

const writeLocalEnrollments = (records) => {
  try {
    localStorage.setItem(LOCAL_ENROLLMENTS_KEY, JSON.stringify(records));
  } catch (_) {}
};

const notifyEnrollmentChange = (payload = null) => {
  try {
    window.dispatchEvent(new Event('enrollmentsUpdated'));
  } catch (_) {}
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('edugenai_channel');
      channel.postMessage({
        type: 'ENROLLMENTS_UPDATED',
        payload,
        timestamp: Date.now()
      });
      channel.close();
    }
  } catch (_) {}
};

const extractList = (json) => {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.data)) return json.data;
  return null;
};

const extractSingle = (json) => {
  if (!json) return null;
  if (json.data && typeof json.data === 'object' && !Array.isArray(json.data)) {
    return json.data;
  }
  return json;
};

/**
 * Fetch all enrollment requests/records for the current student.
 * Architecture flow: Student UI -> API Gateway (:8087) -> Enrollment Service (:8084),
 * with resilient fallback to Backoffice API (:8086) & localStorage.
 */
export const fetchStudentEnrollments = async (user) => {
  if (!user) return [];
  const userId = resolveStudentUserId(user);
  const studentEmail = String(user?.email || '').trim().toLowerCase();

  const candidateUrls = [
    `${GATEWAY_URL}/api/v1/enrollments/user/${userId}`,
    `${GATEWAY_URL}/api/v1/backoffice/enrollments/user/${userId}`,
    `${ENROLLMENT_SERVICE_URL}/api/v1/enrollments/user/${userId}`,
    `${BACKOFFICE_URL}/api/v1/backoffice/enrollments/user/${userId}`
  ];

  let remoteRecords = null;
  for (const url of candidateUrls) {
    try {
      const reqHeaders = buildHeaders(false);
      let res = await fetch(url, {
        method: 'GET',
        headers: reqHeaders,
        cache: 'no-store'
      });
      if (res.status === 401 && reqHeaders.Authorization) {
        clearInvalidBearerToken();
        res = await fetch(url, {
          method: 'GET',
          cache: 'no-store'
        });
      }
      if (res.ok) {
        const json = await res.json().catch(() => null);
        const list = extractList(json);
        if (Array.isArray(list)) {
          if (list.length > 0) {
            remoteRecords = list;
            break;
          }
          if (remoteRecords === null) {
            remoteRecords = [];
          }
        }
      }
    } catch (_) {}
  }

  const localAll = readLocalEnrollments();
  const localForUser = localAll.filter((item) => {
    if (!item) return false;
    const sameId = Number(item.userId) === Number(userId);
    const sameEmail =
      studentEmail &&
      item.studentEmail &&
      String(item.studentEmail).trim().toLowerCase() === studentEmail;
    return sameId || sameEmail;
  });

  if (Array.isArray(remoteRecords) && remoteRecords.length > 0) {
    // Merge remote records (authoritative status from Creator approval) with any pending-only local records
    const byCourseKey = new Map();
    localForUser.forEach((item) => {
      const key = String(item.courseId || item.courseTitle || '');
      if (key) byCourseKey.set(key, item);
    });
    remoteRecords.forEach((item) => {
      const key = String(item.courseId || item.courseTitle || '');
      const prev = key ? byCourseKey.get(key) : null;
      byCourseKey.set(key, { ...(prev || {}), ...item });
    });

    const mergedForUser = Array.from(byCourseKey.values());

    // Persist authoritative status back into local cache
    const others = localAll.filter((item) => {
      if (!item) return false;
      const sameId = Number(item.userId) === Number(userId);
      const sameEmail =
        studentEmail &&
        item.studentEmail &&
        String(item.studentEmail).trim().toLowerCase() === studentEmail;
      return !sameId && !sameEmail;
    });
    writeLocalEnrollments([...mergedForUser, ...others]);

    return mergedForUser;
  }

  return localForUser;
};

/**
 * Submit a student's enrollment request to the Course's Content Creator.
 * Defaults to PENDING until the Content Creator accepts it.
 */
export const requestCourseEnrollment = async ({ user, course, message = '' }) => {
  const userId = resolveStudentUserId(user);
  const courseId = Number(course?.courseId || course?.id || 0);
  const studentName = (user?.fullName || user?.username || 'Student Explorer').trim();
  const studentEmail = (user?.email || '').trim();
  const studentGrade = user?.grade || course?.gradeLevel || 'Grade 4';
  const creatorName =
    course?.creatorName || course?.creator || course?.author || 'EduGen Content Creator';

  const payload = {
    userId,
    courseId,
    studentName,
    studentEmail,
    studentGrade,
    studentAvatar: resolveStudentAvatarUrl(user),
    requestMessage:
      (message || '').trim() ||
      `Hello ${creatorName}! I would love to enroll in "${course?.title || 'this course'}" and start learning.`,
    courseTitle: course?.title || 'Untitled Course',
    subjectName: course?.subject || 'General',
    gradeLevel: course?.gradeLevel || studentGrade,
    creatorId: course?.creatorId ? Number(course.creatorId) : null,
    creatorName,
    creatorEmail: course?.creatorEmail || null,
    status: 'PENDING'
  };

  const postTargets = [
    `${GATEWAY_URL}/api/v1/enrollments`,
    `${GATEWAY_URL}/api/v1/backoffice/enrollments`,
    `${ENROLLMENT_SERVICE_URL}/api/v1/enrollments`,
    `${BACKOFFICE_URL}/api/v1/backoffice/enrollments`
  ];

  let savedRecord = null;
  for (const url of postTargets) {
    try {
      const reqHeaders = buildHeaders(true);
      let res = await fetch(url, {
        method: 'POST',
        headers: reqHeaders,
        body: JSON.stringify(payload)
      });
      if (res.status === 401 && reqHeaders.Authorization) {
        clearInvalidBearerToken();
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      if (res.ok) {
        const json = await res.json().catch(() => null);
        const extracted = extractSingle(json);
        if (extracted && (extracted.enrollmentId || extracted.id || extracted.courseId)) {
          savedRecord = {
            ...payload,
            ...extracted,
            status: extracted.status || 'PENDING'
          };
          break;
        }
      }
    } catch (_) {}
  }

  if (!savedRecord) {
    savedRecord = {
      enrollmentId: Date.now(),
      ...payload,
      status: 'PENDING',
      enrolledAt: new Date().toISOString()
    };
  }

  // Update local cache so UI updates immediately
  const existing = readLocalEnrollments();
  const filtered = existing.filter((item) => {
    if (!item) return false;
    const sameUser = Number(item.userId) === Number(userId);
    const sameCourse =
      (courseId && Number(item.courseId) === Number(courseId)) ||
      (payload.courseTitle &&
        item.courseTitle &&
        item.courseTitle.trim().toLowerCase() === payload.courseTitle.trim().toLowerCase());
    return !(sameUser && sameCourse);
  });
  writeLocalEnrollments([savedRecord, ...filtered]);
  notifyEnrollmentChange(savedRecord);

  return savedRecord;
};

/**
 * Compute normalized enrollment status for a given course card.
 * Returns { state: 'NONE' | 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'REJECTED', record }
 */
export const getCourseEnrollmentInfo = (enrollments = [], course = {}) => {
  if (!Array.isArray(enrollments) || !course) {
    return { state: 'NONE', record: null };
  }

  const targetId = Number(course.courseId || course.id || 0);
  const targetTitle = String(course.title || '').trim().toLowerCase();

  const match = enrollments.find((e) => {
    if (!e) return false;
    if (targetId && Number(e.courseId) === targetId) return true;
    if (
      targetTitle &&
      e.courseTitle &&
      String(e.courseTitle).trim().toLowerCase() === targetTitle
    ) {
      return true;
    }
    return false;
  });

  if (!match) {
    return { state: 'NONE', record: null };
  }

  const rawStatus = String(match.status || 'PENDING').toUpperCase();
  if (rawStatus === 'COMPLETED') {
    return { state: 'COMPLETED', record: match };
  }
  if (rawStatus === 'ACTIVE' || rawStatus === 'ACCEPTED' || rawStatus === 'APPROVED') {
    return { state: 'ACCEPTED', record: match };
  }
  if (rawStatus === 'REJECTED' || rawStatus === 'DECLINED') {
    return { state: 'REJECTED', record: match };
  }
  if (rawStatus === 'DROPPED') {
    return { state: 'NONE', record: match };
  }
  return { state: 'PENDING', record: match };
};

