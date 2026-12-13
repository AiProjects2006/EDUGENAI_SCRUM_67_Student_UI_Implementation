import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import { useSaved } from '../../../context/SavedContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { useUser } from '../../../context/UserContext';
import { useProgress } from '../../../context/ProgressContext';
import { fetchPublishedCourses } from '../../../services/CourseService';
import { getCourseStageSummary } from '../activity-map/oceanStages';
import {
  fetchStudentEnrollments,
  requestCourseEnrollment,
  getCourseEnrollmentInfo
} from '../../../services/EnrollmentService';
import './Courses.css';

const getInitials = (name = '') => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const CreatorAvatar = ({ avatarUrl, name, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const hasValidImg =
    !imgFailed &&
    typeof avatarUrl === 'string' &&
    (avatarUrl.startsWith('data:image/') ||
      avatarUrl.startsWith('http://') ||
      avatarUrl.startsWith('https://') ||
      avatarUrl.startsWith('/'));

  return (
    <div className={`creator-avatar creator-avatar--${size}`}>
      {hasValidImg ? (
        <img
          src={avatarUrl}
          alt={name || 'Content Creator'}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
};

const Courses = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { triggerMascotVoice } = useOceanAudio();
  const { saveItem, removeItem, isSaved } = useSaved();
  const { user } = useUser();
  const { progress } = useProgress();

  const [activeCategory, setActiveCategory] = useState(location.state?.category || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiUnits, setApiUnits] = useState([]);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [enrollments, setEnrollments] = useState([]);

  // Enrollment Request Modal state
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [requestNote, setRequestNote] = useState('');
  const [submittingEnroll, setSubmittingEnroll] = useState(false);
  const [toastBanner, setToastBanner] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [coursesData, enrollmentData] = await Promise.all([
        fetchPublishedCourses().catch(() => []),
        fetchStudentEnrollments(user).catch(() => [])
      ]);
      setApiUnits(Array.isArray(coursesData) ? coursesData : []);
      setEnrollments(Array.isArray(enrollmentData) ? enrollmentData : []);
      setApiLoaded(true);
    } catch (_) {}
  }, [user]);

  useEffect(() => {
    let active = true;
    const safeLoad = () => {
      if (active) loadAll();
    };

    safeLoad();

    window.addEventListener('focus', safeLoad);
    window.addEventListener('storage', safeLoad);
    window.addEventListener('coursesUpdated', safeLoad);
    window.addEventListener('enrollmentsUpdated', safeLoad);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = (event) => {
          if (
            !event.data ||
            event.data.type === 'COURSES_UPDATED' ||
            event.data.type === 'COURSE_PUBLISHED' ||
            event.data.type === 'ENROLLMENTS_UPDATED'
          ) {
            safeLoad();
          }
        };
      }
    } catch (_) {}

    const interval = setInterval(safeLoad, 4000);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', safeLoad);
      window.removeEventListener('storage', safeLoad);
      window.removeEventListener('coursesUpdated', safeLoad);
      window.removeEventListener('enrollmentsUpdated', safeLoad);
      if (channel) channel.close();
    };
  }, [loadAll]);

  useEffect(() => {
    triggerMascotVoice("Let's start your Learning Journey! Pick a course to enroll or continue!");
  }, [triggerMascotVoice]);

  useEffect(() => {
    if (!toastBanner) return undefined;
    const timer = setTimeout(() => setToastBanner(null), 5000);
    return () => clearTimeout(timer);
  }, [toastBanner]);

  const units = apiLoaded
    ? apiUnits
    : user?.courses && user.courses.length > 0
      ? user.courses.map((c, idx) => ({
          id: c.id || idx,
          courseId: c.id || idx,
          title: c.name || c.title,
          subject: c.category || c.subject || 'General',
          gradeLevel: c.gradeLevel || user?.grade || 'Grades 3–5',
          description:
            c.description ||
            'Explore interactive lessons, visual notes, and fun activities crafted for curious young explorers.',
          creatorName: c.creatorName || c.creator || 'EduGen Content Creator',
          creatorAvatar: c.creatorAvatar || null,
          status: 'unlocked',
          image: c.icon || 'twemoji:books',
          thumbnailUrl: c.thumbnailUrl || null
        }))
      : [];

  const categories = ['All', ...new Set(units.map((u) => u.subject).filter(Boolean))];

  const filteredUnits = units.filter((u) => {
    const matchesCategory = activeCategory === 'All' || u.subject === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesCategory;
    const matchesTitle = (u.title || '').toLowerCase().includes(q);
    const matchesDesc = (u.description || '').toLowerCase().includes(q);
    const matchesCreator = (u.creatorName || '').toLowerCase().includes(q);
    return matchesCategory && (matchesTitle || matchesDesc || matchesCreator);
  });

  const openEnrollModal = (course) => {
    setSelectedCourseForEnroll(course);
    setRequestNote(
      `Hi ${course.creatorName || 'Teacher'}! I am ${user?.fullName || 'a student'} (${user?.grade || 'Grade 4'}) and I would love to join "${course.title}".`
    );
    triggerMascotVoice(`Ready to request enrollment in ${course.title}?`);
  };

  const closeEnrollModal = () => {
    if (submittingEnroll) return;
    setSelectedCourseForEnroll(null);
    setRequestNote('');
  };

  const handleConfirmEnroll = async (e) => {
    e.preventDefault();
    if (!selectedCourseForEnroll || submittingEnroll) return;

    setSubmittingEnroll(true);
    try {
      await requestCourseEnrollment({
        user,
        course: selectedCourseForEnroll,
        message: requestNote
      });

      const refreshed = await fetchStudentEnrollments(user);
      setEnrollments(refreshed);

      setToastBanner({
        type: 'success',
        text: `Enrollment request sent to ${selectedCourseForEnroll.creatorName}! You can start the course as soon as they accept.`
      });
      triggerMascotVoice('Awesome! Your enrollment request has been sent to the teacher!');
      setSelectedCourseForEnroll(null);
      setRequestNote('');
    } catch (err) {
      setToastBanner({
        type: 'error',
        text: err?.message || 'Could not send enrollment request. Please try again.'
      });
    } finally {
      setSubmittingEnroll(false);
    }
  };

  return (
    <div className="courses-page">
      <div className="courses-header glass-panel">
        <div className="courses-header-title">
          <h2>
            Your Learning Journey <AppIcon icon="twemoji:books" />
          </h2>
          <p className="courses-subtitle">
            Explore courses created by your teachers, send an enrollment request, and dive into modules once approved!
          </p>
        </div>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search courses or creators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="search-btn" type="button" aria-label="Search">
            <AppIcon icon="twemoji:magnifying-glass-tilted-left" />
          </button>
        </div>
      </div>

      {toastBanner && (
        <div className={`ocean-enroll-toast glass-panel ${toastBanner.type}`}>
          <span className="toast-icon">
            <AppIcon
              icon={
                toastBanner.type === 'error'
                  ? 'twemoji:warning'
                  : 'twemoji:party-popper'
              }
            />
          </span>
          <span>{toastBanner.text}</span>
          <button
            type="button"
            className="toast-close-btn"
            onClick={() => setToastBanner(null)}
          >
            ✕
          </button>
        </div>
      )}

      <div className="categories-filter">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="courses-grid">
        {filteredUnits.length === 0 ? (
          <div className="empty-courses glass-panel">
            <span className="empty-courses-icon">
              <AppIcon icon="twemoji:books" />
            </span>
            <h3>No courses found</h3>
            <p>
              {searchQuery
                ? `No courses match "${searchQuery}".`
                : 'No published courses available yet. Check back soon!'}
            </p>
          </div>
        ) : (
          filteredUnits.map((unit) => {
            const { state: enrollState, record: enrollRecord } = getCourseEnrollmentInfo(
              enrollments,
              unit
            );
            const stageSummary = getCourseStageSummary({
              courseId: unit.courseId || unit.id,
              courseTitle: unit.title,
              completedMap: progress?.completedMapActivities || {}
            });
            const isLocallyCompleted =
              stageSummary.isCourseCompleted ||
              Boolean(progress?.completedCourses?.[String(unit.courseId || unit.id)]) ||
              Boolean(progress?.completedCourses?.[unit.title]);
            const effectiveEnrollState =
              isLocallyCompleted && enrollState === 'ACCEPTED' ? 'COMPLETED' : enrollState;
            const isApproved =
              effectiveEnrollState === 'ACCEPTED' || effectiveEnrollState === 'COMPLETED';

            return (
              <div
                key={unit.id}
                className={`course-card glass-panel enroll-state-${effectiveEnrollState.toLowerCase()}`}
                onMouseEnter={() => triggerMascotVoice(unit.title)}
              >
                {/* Top Meta Row: Subject / Grade + Enrollment Pill & Save Star */}
                <div className="course-card-top">
                  <div className="course-tags-group">
                    <span className="subject-pill">{unit.subject}</span>
                    {unit.gradeLevel && (
                      <span className="grade-pill">{unit.gradeLevel}</span>
                    )}
                  </div>

                  <div className="course-top-actions">
                    {effectiveEnrollState === 'ACCEPTED' && (
                      <span className="enrollment-status-chip chip-enrolled">
                        ✓ Enrolled
                      </span>
                    )}
                    {effectiveEnrollState === 'COMPLETED' && (
                      <span className="enrollment-status-chip chip-completed">
                        <AppIcon icon="twemoji:trophy" /> Completed
                      </span>
                    )}
                    {effectiveEnrollState === 'PENDING' && (
                      <span className="enrollment-status-chip chip-pending">
                        ⏳ Pending
                      </span>
                    )}
                    {effectiveEnrollState === 'REJECTED' && (
                      <span className="enrollment-status-chip chip-rejected">
                        Declined
                      </span>
                    )}

                    <button
                      type="button"
                      className={`gamified-star-btn ${isSaved(unit.id, 'Courses') ? 'saved' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isSaved(unit.id, 'Courses')) {
                          removeItem(unit.id, 'Courses');
                        } else {
                          saveItem({
                            id: unit.id,
                            type: 'Courses',
                            title: unit.title,
                            icon: unit.image
                          });
                        }
                      }}
                      title="Save to Treasure Chest"
                    >
                      <AppIcon icon="twemoji:star" />
                    </button>
                  </div>
                </div>

                {/* Course Thumbnail / Icon */}
                <div
                  className={`course-image ${unit.thumbnailUrl ? 'has-thumbnail' : ''}`}
                >
                  {unit.thumbnailUrl ? (
                    <img src={unit.thumbnailUrl} alt={unit.title} />
                  ) : (
                    <AppIcon icon={unit.image} />
                  )}
                </div>

                {/* Course Title & Description */}
                <div className="course-body">
                  <h3 className="course-title">{unit.title}</h3>
                  <p className="course-description" title={unit.description}>
                    {unit.description}
                  </p>
                  {isApproved && (
                    <div className="course-stage-batches">
                      <span className="course-stage-count">
                        {effectiveEnrollState === 'COMPLETED'
                          ? 'Course Completed • 5/5 Batches'
                          : `${stageSummary.stagesCompleted}/5 Activity Map Batches`}
                      </span>
                      {stageSummary.earnedBadges.length > 0 && (
                        <div className="course-mini-batches">
                          {stageSummary.earnedBadges.map((b) => (
                            <img
                              key={b.badgeId || b.stageNumber}
                              src={b.image}
                              alt={b.rewardName}
                              title={`${b.rewardName} Batch`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Course Owner (Content Creator) Profile Picture & Name */}
                <div className="course-creator-strip">
                  <CreatorAvatar
                    avatarUrl={unit.creatorAvatar}
                    name={unit.creatorName}
                    size="md"
                  />
                  <div className="course-creator-meta">
                    <span className="creator-role-label">Course Creator</span>
                    <strong className="creator-display-name">
                      {unit.creatorName}
                    </strong>
                  </div>
                </div>

                {/* Action / Enrollment Section */}
                <div className="course-card-footer">
                  {isApproved ? (
                    <button
                      type="button"
                      className="btn-primary course-action-btn"
                      onClick={() =>
                        navigate('/modules', {
                          state: {
                            course: unit.title,
                            courseId: unit.courseId || unit.id,
                            subject: unit.subject
                          }
                        })
                      }
                    >
                      {effectiveEnrollState === 'COMPLETED' ? (
                        <>
                          <AppIcon icon="twemoji:check-mark-button" /> Review Course
                        </>
                      ) : (
                        <>
                          <AppIcon icon="twemoji:play-button" /> Start / Continue
                        </>
                      )}
                    </button>
                  ) : effectiveEnrollState === 'PENDING' ? (
                    <div className="pending-approval-box">
                      <button
                        type="button"
                        className="btn-pending-enrollment"
                        disabled
                      >
                        <AppIcon icon="twemoji:hourglass-not-done" /> Pending Approval
                      </button>
                      <span className="pending-helper-text">
                        Sent to {unit.creatorName} for approval
                      </span>
                    </div>
                  ) : effectiveEnrollState === 'REJECTED' ? (
                    <div className="rejected-enrollment-box">
                      {enrollRecord?.rejectionReason && (
                        <p className="rejection-note">
                          Note: &ldquo;{enrollRecord.rejectionReason}&rdquo;
                        </p>
                      )}
                      <button
                        type="button"
                        className="btn-enroll-request"
                        onClick={() => openEnrollModal(unit)}
                      >
                        <AppIcon icon="twemoji:counterclockwise-arrows-button" /> Request Again
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn-enroll-request"
                      onClick={() => openEnrollModal(unit)}
                    >
                      <AppIcon icon="twemoji:sparkles" /> Enroll Now
                    </button>
                  )}
                </div>

                {effectiveEnrollState === 'COMPLETED' && (
                  <div className="completion-badge" title="Course Completed — All 5 Activity Map Batches Earned">
                    <AppIcon icon="twemoji:trophy" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Enrollment Request Modal */}
      {selectedCourseForEnroll && (
        <div
          className="enroll-modal-backdrop"
          onClick={closeEnrollModal}
          role="presentation"
        >
          <div
            className="enroll-modal glass-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enroll-modal-heading"
          >
            <div className="enroll-modal-header">
              <div>
                <span className="enroll-modal-eyebrow">Course Enrollment Request</span>
                <h3 id="enroll-modal-heading">{selectedCourseForEnroll.title}</h3>
              </div>
              <button
                type="button"
                className="enroll-modal-close"
                onClick={closeEnrollModal}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <p className="enroll-modal-desc">
              {selectedCourseForEnroll.description}
            </p>

            {/* Content Creator Recipient Card */}
            <div className="enroll-modal-creator-card">
              <CreatorAvatar
                avatarUrl={selectedCourseForEnroll.creatorAvatar}
                name={selectedCourseForEnroll.creatorName}
                size="lg"
              />
              <div className="enroll-modal-creator-info">
                <span className="creator-role-label">Request Goes To Content Creator</span>
                <strong>{selectedCourseForEnroll.creatorName}</strong>
                <span className="enroll-modal-subtag">
                  {selectedCourseForEnroll.subject} • {selectedCourseForEnroll.gradeLevel}
                </span>
              </div>
            </div>

            <form onSubmit={handleConfirmEnroll} className="enroll-modal-form">
              <div className="enroll-student-summary">
                <div className="summary-item">
                  <span className="summary-label">Student Name</span>
                  <span className="summary-value">
                    {user?.fullName || user?.username || 'Student Explorer'}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Grade</span>
                  <span className="summary-value">{user?.grade || 'Grade 4'}</span>
                </div>
                <div className="summary-item summary-item-wide">
                  <span className="summary-label">Student Email</span>
                  <span className="summary-value">
                    {user?.email || 'student@edugenai.com'}
                  </span>
                </div>
              </div>

              <label className="enroll-note-label" htmlFor="enrollment-note-input">
                Message to {selectedCourseForEnroll.creatorName} (Optional)
              </label>
              <textarea
                id="enrollment-note-input"
                className="enroll-note-textarea"
                rows={3}
                value={requestNote}
                onChange={(e) => setRequestNote(e.target.value)}
                placeholder="Write a short greeting or why you're excited to join this course..."
              />

              <div className="enroll-modal-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={closeEnrollModal}
                  disabled={submittingEnroll}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-enroll-submit"
                  disabled={submittingEnroll}
                >
                  {submittingEnroll ? (
                    'Sending Request...'
                  ) : (
                    <>
                      <AppIcon icon="twemoji:rocket" /> Send Enrollment Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
