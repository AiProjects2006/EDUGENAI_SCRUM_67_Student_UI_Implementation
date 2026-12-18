import { apiRequest } from './api';
import { getCurrentStudentUser } from './AuthService';

const DISMISSED_KEY_PREFIX = 'edugenai_dismissed_notifications_';

export const resolveStudentRecipientId = (user) => {
  const stored = getCurrentStudentUser() || {};
  const candidate = user?.id ?? user?.userId ?? stored.id ?? stored.userId ?? 1;
  return String(candidate);
};

const readDismissedIds = (recipientId) => {
  try {
    const raw = localStorage.getItem(`${DISMISSED_KEY_PREFIX}${recipientId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.map(String));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
};

const saveDismissedId = (recipientId, id) => {
  try {
    const set = readDismissedIds(recipientId);
    set.add(String(id));
    localStorage.setItem(`${DISMISSED_KEY_PREFIX}${recipientId}`, JSON.stringify([...set]));
  } catch {
    // ignore storage errors
  }
};

const mapNotificationVisual = (eventType = '') => {
  const upper = String(eventType).toUpperCase();
  if (upper.includes('COURSE')) {
    return { icon: 'twemoji:books', actionText: 'Explore Courses', actionPath: '/courses', accent: '#38bdf8' };
  }
  if (upper.includes('ENROLL')) {
    return { icon: 'twemoji:party-popper', actionText: 'Open My Courses', actionPath: '/courses', accent: '#34d399' };
  }
  if (upper.includes('RETENTION') || upper.includes('MISSION') || upper.includes('REMINDER') || upper.includes('STREAK')) {
    return { icon: 'twemoji:sparkles', actionText: "Let's Play!", actionPath: '/recommendations', accent: '#f472b6' };
  }
  if (upper.includes('SUBSCRIPTION')) {
    return { icon: 'twemoji:locked-with-key', actionText: 'View Profile', actionPath: 'profile', accent: '#fbbf24' };
  }
  return { icon: 'twemoji:bell', actionText: 'Go to Dashboard', actionPath: '/dashboard', accent: '#a78bfa' };
};

const formatRelativeTime = (iso) => {
  if (!iso) return 'Just now';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Just now';
  const diffMins = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
};

const FALLBACK_NOTIFICATIONS = [
  {
    id: 'demo-1',
    eventType: 'MISSION_REMINDER',
    icon: 'twemoji:brain',
    title: 'Time for a Quick Quest!',
    message: "Bubbles saved a fun activity waiting for you in Courses!",
    time: 'Just now',
    actionText: "Let's Go!",
    actionPath: '/courses',
    accent: '#38bdf8',
    read: false,
    isDemo: true
  },
  {
    id: 'demo-2',
    eventType: 'COURSE_PUBLISHED',
    icon: 'twemoji:star',
    title: 'New Adventure Unlocked',
    message: 'Check your personalized recommendations to earn bonus stars.',
    time: 'Today',
    actionText: 'See Picks',
    actionPath: '/recommendations',
    accent: '#f472b6',
    read: false,
    isDemo: true
  }
];

/**
 * Fetch student notifications strictly through API Gateway (:8087) -> Notification Service (:8093)
 * per EduGen AI system architecture diagram.
 */
export async function fetchStudentNotifications(user) {
  const recipientId = resolveStudentRecipientId(user);
  const dismissed = readDismissedIds(recipientId);

  try {
    const rawList = await apiRequest(
      `/api/notifications/${encodeURIComponent(recipientId)}?role=STUDENT&includeBroadcasts=true`
    );

    if (Array.isArray(rawList)) {
      const normalized = rawList
        .filter((item) => item && !item.read && !dismissed.has(String(item.id)))
        .map((item) => {
          const visual = mapNotificationVisual(item.eventType);
          return {
            id: item.id,
            eventId: item.eventId,
            eventType: item.eventType || 'NOTIFICATION',
            recipientId: item.recipientId,
            title: item.subject || 'New Update!',
            message: item.message || '',
            time: formatRelativeTime(item.createdAt),
            createdAt: item.createdAt,
            read: Boolean(item.read),
            ...visual,
            isDemo: false
          };
        });

      return { items: normalized, source: 'live' };
    }
  } catch {
    // Graceful offline fallback
  }

  return {
    items: FALLBACK_NOTIFICATIONS.filter((item) => !dismissed.has(String(item.id))),
    source: 'fallback'
  };
}

export async function markStudentNotificationRead(notification, user) {
  const recipientId = resolveStudentRecipientId(user);
  if (!notification) return;
  saveDismissedId(recipientId, notification.id);

  if (notification.isDemo) return;

  try {
    await apiRequest(
      `/api/notifications/${encodeURIComponent(notification.id)}/read?recipientId=${encodeURIComponent(recipientId)}`,
      { method: 'PATCH' }
    );
  } catch {
    // Local dismissal already recorded
  }
}

export async function markAllStudentNotificationsRead(notifications, user) {
  const recipientId = resolveStudentRecipientId(user);
  (Array.isArray(notifications) ? notifications : []).forEach((n) => {
    if (n?.id != null) saveDismissedId(recipientId, n.id);
  });

  try {
    await apiRequest(
      `/api/notifications/${encodeURIComponent(recipientId)}/read-all?role=STUDENT`,
      { method: 'PATCH' }
    );
  } catch {
    // Local dismissal already recorded
  }
}

export default {
  fetchStudentNotifications,
  markStudentNotificationRead,
  markAllStudentNotificationsRead
};
