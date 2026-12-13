import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeCard from './components/WelcomeCard/WelcomeCard';
import AchievementCard from './components/AchievementCard/AchievementCard';
import { useOceanAudio } from '../../../context/AudioContext';
import { useUser } from '../../../context/UserContext';
import { useProgress } from '../../../context/ProgressContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
<<<<<<< Updated upstream
=======
import { fetchPublishedCourses } from '../../../services/CourseService';
import {
  fetchStudentEnrollments,
  getCourseEnrollmentInfo
} from '../../../services/EnrollmentService';
>>>>>>> Stashed changes
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { triggerMascotVoice } = useOceanAudio();
  const { user } = useUser();
  const { progress } = useProgress();
  const studentName = user?.fullName?.split(' ')[0] || 'Alex';
<<<<<<< Updated upstream
=======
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
    } catch (_) {}

    return () => {
      active = false;
      window.removeEventListener('focus', loadCourses);
      window.removeEventListener('storage', loadCourses);
      window.removeEventListener('enrollmentsUpdated', loadCourses);
      if (channel) channel.close();
    };
  }, [user]);
>>>>>>> Stashed changes

  useEffect(() => {
    triggerMascotVoice(`Welcome back to your Dashboard  ${studentName}! Ready to learn?`);
  }, [triggerMascotVoice]);

  const coursesWithEnrollment = recentCourses.map((c) => {
    const info = getCourseEnrollmentInfo(enrollments, c);
    return { ...c, enrollState: info.state };
  });

<<<<<<< Updated upstream
=======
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

>>>>>>> Stashed changes
  return (
    <div className="dashboard-page">
      {/* 1. Welcome Section */}
      <WelcomeCard name={studentName} streak={5} />

      <div className="dashboard-grid">
        {/* Left Column: Learning & Missions */}
        <div className="dashboard-column left-column">
          {/* 2. Continue Learning Card */}
          <div className="continue-learning ocean-card">
            <div className="card-header">
              <h3>Continue Learning</h3>
              <span className="badge-new">Recent</span>
            </div>
<<<<<<< Updated upstream
            <div className="continue-content">
              <div className="course-icon math-bg"><AppIcon icon="twemoji:abacus" /></div>
              <div className="course-details">
                <h4>Fractions & Decimals</h4>
                <p>Math • Level 3</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: '65%' }}></div>
                </div>
              </div>
              <button className="btn-primary" onClick={() => navigate('/activity-map')}>
                Resume
              </button>
            </div>
            <div className="continue-content">
              <div className="course-icon math-bg"><AppIcon icon="twemoji:abacus" /></div>
              <div className="course-details">
                <h4>Fractions & Decimals</h4>
                <p>Math • Level 3</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: '65%' }}></div>
                </div>
              </div>
              <button className="btn-primary" onClick={() => navigate('/activity-map')}>
                Resume
              </button>
            </div>
=======
            {continueItems.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: '#e2e8f0' }}>
                <p>No active courses yet!</p>
                <button
                  className="btn-primary"
                  style={{ marginTop: '0.75rem' }}
                  onClick={() => navigate('/courses')}
                >
                  Explore Courses <AppIcon icon="twemoji:books" />
                </button>
              </div>
            ) : (
              continueItems.map((item, idx) => {
                const isApproved =
                  item.enrollState === 'ACCEPTED' || item.enrollState === 'COMPLETED';
                const isPending = item.enrollState === 'PENDING';

                return (
                  <div key={item.id || idx} className="continue-content">
                    <div className="course-icon math-bg">
                      <AppIcon icon={item.image || 'twemoji:books'} />
                    </div>
                    <div className="course-details">
                      <h4>{item.title}</h4>
                      <p>
                        {item.subject}
                        {item.creatorName ? ` • By ${item.creatorName}` : ''} •{' '}
                        {isApproved
                          ? 'Enrolled'
                          : isPending
                            ? 'Pending Creator Approval'
                            : 'Available to Enroll'}
                      </p>
                      {isApproved && (
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${60 + ((idx * 15) % 35)}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                    {isApproved ? (
                      <button
                        className="btn-primary"
                        onClick={() =>
                          navigate('/modules', {
                            state: {
                              course: item.title,
                              courseId: item.courseId || item.id,
                              subject: item.subject
                            }
                          })
                        }
                      >
                        Resume
                      </button>
                    ) : (
                      <button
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
>>>>>>> Stashed changes
          </div>

          <div className="ocean-card">
            <div className="card-header">
              <h3><AppIcon icon="twemoji:direct-hit" /> Personalized Next Picks</h3>
              <span className="badge-new">AI Tool</span>
            </div>
            <p style={{ opacity: 0.9, marginBottom: '1rem', lineHeight: 1.45 }}>
              Get AI-ranked courses, Activity Map quests, and study tips tailored to your{' '}
              <strong>{Math.round(Number(progress.averageScore || 0))}%</strong> average score and{' '}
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

        {/* Right Column: Batches & Progress */}
        <div className="dashboard-column right-column">
          <AchievementCard />
        </div>
      </div>
      {/* 5. Subject Grid */}
      <div className="subjects-section" style={{ marginTop: '2rem' }}>
        <h3>Your Subjects</h3>
          <div className="subject-bubbles-container">
            {(() => {
              const uniqueCategories = [...new Set((user?.courses || []).map(c => c.category))];
              return uniqueCategories.length > 0 ? (
                uniqueCategories.map((category, idx) => {
                  let icon = "twemoji:books";
                  if (category === 'Math') icon = "twemoji:abacus";
                  if (category === 'Science') icon = "twemoji:microscope";
                  if (category === 'English') icon = "twemoji:open-book";
                  return (
                    <div 
                      key={idx} 
                      className={`subject-bubble glass-panel ${category.toLowerCase()}`} 
                      onMouseEnter={() => triggerMascotVoice(`${category}! Let's start learning!`)} 
                      onClick={() => navigate('/courses', { state: { category: category } })}
                    >
                      <span className="subject-icon"><AppIcon icon={icon} /></span>
                      <h4>{category}</h4>
                    </div>
                  );
                })
              ) : (
                <div style={{ color: 'white', padding: '1rem', width: '100%', textAlign: 'center' }}>
                  <p>No subjects selected yet! Head back to enroll.</p>
                  <button className="btn-secondary" onClick={() => navigate('/grade-select')} style={{ marginTop: '10px' }}>Select Courses</button>
                </div>
              );
            })()}
          </div>
        </div>
    </div>
  );
};

export default Dashboard;
