import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeCard from './components/WelcomeCard/WelcomeCard';
import AchievementCard from './components/AchievementCard/AchievementCard';
import { useOceanAudio } from '../../../context/AudioContext';
import { useUser } from '../../../context/UserContext';
import { useProgress } from '../../../context/ProgressContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchPublishedCourses } from '../../../services/CourseService';
import {
  fetchStudentEnrollments,
  getCourseEnrollmentInfo
} from '../../../services/EnrollmentService';
import {
  OCEAN_STAGES,
<<<<<<< Updated upstream
  getCourseStageSummary,
  summarizeEarnedBadgesByCourseModule
=======
  getCourseStageSummary
>>>>>>> Stashed changes
} from '../activity-map/oceanStages';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { triggerMascotVoice } = useOceanAudio();
  const { user } = useUser();
  const { progress } = useProgress();
  const studentName = user?.fullName?.split(' ')[0] || 'Alex';
  const [recentCourses, setRecentCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    let active = true;
    const loadCourses = () => {
      Promise.all([
        fetchPublishedCourses().catch(() => []),
        fetchStudentEnrollments(user).catch(() => [])
      ]).then(([courses, enrollList]) => {
        if (active) {
          if (Array.isArray(courses)) setRecentCourses(courses);
          if (Array.isArray(enrollList)) setEnrollments(enrollList);
        }
      });
    };

    loadCourses();
    window.addEventListener('focus', loadCourses);
    window.addEventListener('storage', loadCourses);
    window.addEventListener('enrollmentsUpdated', loadCourses);

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = () => loadCourses();
      }
<<<<<<< Updated upstream
    } catch (_) {}
=======
    } catch (_) { }
>>>>>>> Stashed changes

    return () => {
      active = false;
      window.removeEventListener('focus', loadCourses);
      window.removeEventListener('storage', loadCourses);
      window.removeEventListener('enrollmentsUpdated', loadCourses);
      if (channel) channel.close();
    };
  }, [user]);

  useEffect(() => {
    triggerMascotVoice(`Welcome back to your Dashboard ${studentName}! Ready to learn?`);
  }, [triggerMascotVoice, studentName]);

  const completedMap = progress.completedMapActivities || {};
  const coursesWithEnrollment = recentCourses.map((c) => {
    const info = getCourseEnrollmentInfo(enrollments, c);
    return { ...c, enrollState: info.state };
  });

  const approvedOrPending = coursesWithEnrollment.filter(
    (c) =>
      c.enrollState === 'ACCEPTED' ||
      c.enrollState === 'COMPLETED' ||
      c.enrollState === 'PENDING'
  );

  const continueItems =
    approvedOrPending.length > 0
      ? approvedOrPending.slice(0, 3)
      : coursesWithEnrollment.slice(0, 3);

<<<<<<< Updated upstream
  const courseBadgeGroups = summarizeEarnedBadgesByCourseModule({
    completedMap,
    courses: recentCourses
  });
  const completedCoursesCount = Math.max(
    Number(progress.coursesCompleted || 0),
    Object.keys(progress.completedCourses || {}).length,
    recentCourses.filter((c) =>
      getCourseStageSummary({
        completedMap,
        courseId: c.courseId || c.id,
        courseTitle: c.title
      }).isCourseCompleted
    ).length
  );
=======
>>>>>>> Stashed changes
  const averageScore = Math.round(Number(progress.averageScore || 0));

  return (
    <div className="dashboard-page">
      {/* 1. Welcome Section */}
      <WelcomeCard name={studentName} streak={progress.currentStreakDays || 1} />

      <div className="dashboard-grid">
        {/* Left Column: Courses & Recommendations */}
        <div className="dashboard-column left-column">
          <div className="continue-learning ocean-card">
            <div className="card-header">
              <h3>Continue Learning</h3>
              <span className="badge-new">Courses</span>
            </div>
            {continueItems.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#e2e8f0' }}>
                <p>No active courses yet!</p>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: '0.75rem' }}
                  onClick={() => navigate('/courses')}
                >
                  Explore Courses <AppIcon icon="twemoji:books" />
                </button>
              </div>
            ) : (
              continueItems.map((item, idx) => {
                const courseId = item.courseId || item.id;
                const stageSummary = getCourseStageSummary({
                  completedMap,
                  courseId,
                  courseTitle: item.title
                });
                const isCourseDone = item.enrollState === 'COMPLETED' || stageSummary.isCourseCompleted;
                const isApproved = item.enrollState === 'ACCEPTED' || isCourseDone;
                const isPending = item.enrollState === 'PENDING';
                const stagePct = Math.round((stageSummary.stagesCompleted / OCEAN_STAGES.length) * 100);

                return (
                  <div key={courseId || idx} className="continue-content">
                    <div className="course-icon math-bg">
                      <AppIcon icon={item.image || 'twemoji:books'} />
                    </div>
                    <div className="course-details">
                      <h4>{item.title}</h4>
                      <p>
                        {item.subject}
                        {item.creatorName ? ` • By ${item.creatorName}` : ''} •{' '}
                        {isCourseDone
                          ? 'Completed (5/5 Batches)'
                          : isApproved
                            ? `${stageSummary.stagesCompleted}/${OCEAN_STAGES.length} Map Stages`
                            : isPending
                              ? 'Pending Creator Approval'
                              : 'Available to Enroll'}
                      </p>
                      {isApproved && (
<<<<<<< Updated upstream
                        <>
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{ width: `${stagePct}%` }}
                            ></div>
                          </div>
                          {stageSummary.earnedBadges.length > 0 && (
                            <div className="course-earned-mini-badges">
                              {stageSummary.earnedBadges.map((b) => (
                                <span key={b.badgeId} className="course-mini-batch" title={b.badgeName}>
                                  <img src={b.image} alt={b.badgeName} />
                                  {b.badgeName}
                                </span>
                              ))}
                            </div>
                          )}
                        </>
=======
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${stagePct}%` }}
                          ></div>
                        </div>
>>>>>>> Stashed changes
                      )}
                    </div>
                    {isApproved ? (
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() =>
                          navigate('/modules', {
                            state: {
                              course: item.title,
                              courseId,
                              subject: item.subject
                            }
                          })
                        }
                      >
                        {isCourseDone ? 'Review' : 'Resume'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => navigate('/courses')}
                      >
                        {isPending ? 'Pending' : 'Enroll'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="ocean-card">
            <div className="card-header">
              <h3><AppIcon icon="twemoji:direct-hit" /> Personalized Next Picks</h3>
              <span className="badge-new">AI Tool</span>
            </div>
            <p style={{ opacity: 0.9, marginBottom: '1rem', lineHeight: 1.45 }}>
              Get AI-ranked courses, Activity Map quests, and study tips tailored to your{' '}
              <strong>{averageScore}%</strong> average score and{' '}
              <strong>{user?.learningStyle || 'Interactive'}</strong> learning style.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate('/recommendations')}
            >
              View My Recommendations <AppIcon icon="twemoji:sparkles" />
            </button>
          </div>
        </div>

<<<<<<< Updated upstream
        {/* Right Column: Activity Map Progress & Batches Only (No Coins/Stars/XP) */}
        <div className="dashboard-column right-column">
          <div className="ocean-card dashboard-summary-card">
            <div className="card-header">
              <h3><AppIcon icon="twemoji:trophy" /> Learning Progress</h3>
              <button
                type="button"
                className="badge-view-all-btn"
                onClick={() => navigate('/progress')}
              >
                Full Progress →
              </button>
            </div>
            <div className="stats-row">
              <div className="stat-card glass-panel">
                <span className="icon"><AppIcon icon="twemoji:graduation-cap" /></span>
                <div className="stat-info">
                  <h4>Courses Done</h4>
                  <p>{completedCoursesCount}</p>
                </div>
              </div>
              <div className="stat-card glass-panel">
                <span className="icon"><AppIcon icon="twemoji:world-map" /></span>
                <div className="stat-info">
                  <h4>Stages Cleared</h4>
                  <p>{progress.mapActivitiesDone || 0}</p>
                </div>
              </div>
              <div className="stat-card glass-panel">
                <span className="icon"><AppIcon icon="twemoji:direct-hit" /></span>
                <div className="stat-info">
                  <h4>Avg Score</h4>
                  <p>{averageScore}%</p>
                </div>
              </div>
            </div>

            {courseBadgeGroups.length > 0 && (
              <div className="dashboard-course-batches">
                <span className="dashboard-sub-kicker">COMPLETED COURSE &amp; MODULE BATCHES</span>
                <div className="dashboard-batch-groups">
                  {courseBadgeGroups.slice(0, 3).map((group) => (
                    <div key={group.key} className="dashboard-batch-group-row">
                      <div className="dashboard-batch-group-label">
                        <strong>{group.courseTitle || group.moduleTitle}</strong>
                        {group.courseTitle && group.moduleTitle !== group.courseTitle && (
                          <small>{group.moduleTitle}</small>
                        )}
                      </div>
                      <div className="dashboard-batch-group-icons">
                        {group.badges.map((b) => (
                          <img
                            key={b.badgeId}
                            src={b.image}
                            alt={b.badgeName}
                            title={`Stage ${b.stageNumber}: ${b.badgeName}`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

=======
        {/* Right Column */}
        <div className="dashboard-column right-column">
>>>>>>> Stashed changes
          <AchievementCard badges={progress.badges || []} />
        </div>
      </div>

      {/* Subject Grid */}
      <div className="subjects-section" style={{ marginTop: '2rem' }}>
        <h3>Your Subjects</h3>
        <div className="subject-bubbles-container">
          {(() => {
            const userCats = (user?.courses || []).map((c) => c.category || c.subject).filter(Boolean);
            const recentCats = recentCourses.map((c) => c.subject).filter(Boolean);
            const uniqueCategories = [...new Set([...userCats, ...recentCats])];
            return uniqueCategories.length > 0 ? (
              uniqueCategories.map((category, idx) => {
                let icon = 'twemoji:books';
                if (category === 'Math' || category === 'Mathematics') icon = 'twemoji:abacus';
                if (category === 'Science' || category === 'Environmental Studies') icon = 'twemoji:deciduous-tree';
                if (category === 'ICT') icon = 'twemoji:desktop-computer';
                if (category === 'English') icon = 'twemoji:open-book';
                return (
                  <div
                    key={idx}
                    className={`subject-bubble glass-panel ${category.toLowerCase().replace(/\s+/g, '-')}`}
                    onMouseEnter={() => triggerMascotVoice(`${category}! Let's start learning!`)}
                    onClick={() => navigate('/courses', { state: { category } })}
                  >
                    <span className="subject-icon"><AppIcon icon={icon} /></span>
                    <h4>{category}</h4>
                  </div>
                );
              })
            ) : (
              <div style={{ color: 'white', padding: '1rem', width: '100%', textAlign: 'center' }}>
                <p>No subjects selected yet! Pick a course to start your Activity Map journey.</p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => navigate('/courses')}
                  style={{ marginTop: '10px' }}
                >
                  Explore Courses
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
