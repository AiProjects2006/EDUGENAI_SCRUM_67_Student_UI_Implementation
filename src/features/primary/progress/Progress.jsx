import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProgress } from '../../../context/ProgressContext';
import { useUser } from '../../../context/UserContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchPublishedCourses } from '../../../services/CourseService';
import {
  fetchStudentEnrollments,
  getCourseEnrollmentInfo
} from '../../../services/EnrollmentService';
import { OCEAN_STAGES, getCourseStageSummary, getOceanStageMeta } from '../activity-map/oceanStages';
import './Progress.css';

const Progress = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { progress } = useProgress();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublishedCourses().catch(() => []),
      fetchStudentEnrollments(user).catch(() => [])
    ]).then(([courseList, enrollList]) => {
      if (!active) return;
      if (Array.isArray(courseList)) setCourses(courseList);
      if (Array.isArray(enrollList)) setEnrollments(enrollList);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const badges = progress.badges || [];
  const earnedBadgesCount = badges.filter((b) => b.earned).length;
  const completedMapEntries = Object.values(progress.completedMapActivities || {});
  const mapStagesCleared = Math.max(
    Number(progress.mapActivitiesDone || 0),
    completedMapEntries.filter((e) => e && (e.passed || Number(e.percentage || 0) >= 40)).length
  );

  // Courses currently started or approved for this student
  const roadmapCourses = courses.filter((course) => {
    const { state } = getCourseEnrollmentInfo(enrollments, course);
    if (state === 'ACCEPTED' || state === 'COMPLETED') return true;
    const summary = getCourseStageSummary({
      courseId: course.courseId || course.id,
      courseTitle: course.title,
      completedMap: progress.completedMapActivities || {}
    });
    return summary.stagesCompleted > 0;
  });

  const completedCoursesCount = Math.max(
    Number(progress.coursesCompleted || 0),
    Object.keys(progress.completedCourses || {}).length,
    roadmapCourses.filter((course) => {
      const { state } = getCourseEnrollmentInfo(enrollments, course);
      const summary = getCourseStageSummary({
        courseId: course.courseId || course.id,
        courseTitle: course.title,
        completedMap: progress.completedMapActivities || {}
      });
      return state === 'COMPLETED' || summary.isCourseCompleted;
    }).length
  );

  const recentScores =
    Array.isArray(progress.recentScores) && progress.recentScores.length > 0
      ? progress.recentScores
      : completedMapEntries
          .slice()
          .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0))
          .slice(0, 8);

  return (
    <div className="progress-page">
      <div className="progress-header ocean-card">
        <h2>
          My Progress &amp; Batches <AppIcon icon="twemoji:trophy" />
        </h2>
        <p>
          Complete your module slides and exercises, then clear all 5 Activity Map stages to earn
          every batch and complete a course!
        </p>

        <div className="completion-flow-steps">
          <span className="flow-step">
            <AppIcon icon="twemoji:books" /> 1. Module Exercises
          </span>
          <span className="flow-arrow">&rarr;</span>
          <span className="flow-step">
            <AppIcon icon="twemoji:world-map" /> 2. 5-Stage Activity Map
          </span>
          <span className="flow-arrow">&rarr;</span>
          <span className="flow-step is-goal">
            <AppIcon icon="twemoji:graduation-cap" /> 3. Course Completed &amp; 5 Batches
          </span>
        </div>
      </div>

      <div className="progress-stats-row">
        <div className="stat-card ocean-card">
          <AppIcon icon="twemoji:graduation-cap" className="stat-icon" />
          <div className="stat-info">
            <h4>Courses Completed</h4>
            <p>{completedCoursesCount}</p>
          </div>
        </div>
        <div className="stat-card ocean-card">
          <AppIcon icon="twemoji:world-map" className="stat-icon" />
          <div className="stat-info">
            <h4>Map Stages Cleared</h4>
            <p>{mapStagesCleared}</p>
          </div>
        </div>
        <div className="stat-card ocean-card">
          <AppIcon icon="twemoji:trophy" className="stat-icon" />
          <div className="stat-info">
            <h4>My Batches</h4>
            <p>
              {earnedBadgesCount} / {badges.length}
            </p>
          </div>
        </div>
      </div>

      <div className="progress-sections">
        <section className="progress-section ocean-card">
          <h3>
            Course Completion Roadmap <AppIcon icon="twemoji:compass" />
          </h3>
          {roadmapCourses.length === 0 ? (
            <div className="progress-empty-box">
              <p>
                Enroll in a course and study its modules, then clear all 5 Activity Map stages to
                unlock every stage batch and complete the course!
              </p>
              <button type="button" className="ocean-btn" onClick={() => navigate('/courses')}>
                Browse Courses &rarr;
              </button>
            </div>
          ) : (
            <div className="course-roadmap-list">
              {roadmapCourses.map((course) => {
                const courseId = course.courseId || course.id;
                const { state: enrollState } = getCourseEnrollmentInfo(enrollments, course);
                const summary = getCourseStageSummary({
                  courseId,
                  courseTitle: course.title,
                  completedMap: progress.completedMapActivities || {}
                });
                const isCourseDone =
                  enrollState === 'COMPLETED' ||
                  summary.isCourseCompleted ||
                  Boolean(progress.completedCourses?.[String(courseId)]) ||
                  Boolean(progress.completedCourses?.[course.title]);
                const earnedStageNums = new Set(summary.earnedBadges.map((b) => b.stageNumber));
                const pct = Math.round((summary.stagesCompleted / OCEAN_STAGES.length) * 100);

                return (
                  <div
                    key={courseId || course.title}
                    className={`course-roadmap-card ${isCourseDone ? 'is-completed' : ''}`}
                  >
                    <div className="course-roadmap-top">
                      <div>
                        <span className="course-roadmap-subject">
                          {course.subject || 'Course'}
                        </span>
                        <h4>{course.title}</h4>
                      </div>
                      <div className="course-roadmap-actions">
                        <span className={`course-roadmap-status ${isCourseDone ? 'done' : ''}`}>
                          {isCourseDone
                            ? 'Course Completed • 5/5 Batches'
                            : `${summary.stagesCompleted}/5 Map Stages`}
                        </span>
                        <button
                          type="button"
                          className="ocean-btn roadmap-map-btn"
                          onClick={() =>
                            navigate('/activity-map', {
                              state: {
                                courseId,
                                course: course.title,
                                subject: course.subject,
                                from: 'progress'
                              }
                            })
                          }
                        >
                          {isCourseDone ? 'Review Map' : 'Open Activity Map'}
                        </button>
                      </div>
                    </div>

                    <div className="course-roadmap-bar">
                      <div className="course-roadmap-fill" style={{ width: `${pct}%` }} />
                    </div>

                    <div className="course-roadmap-stages">
                      {OCEAN_STAGES.map((stage) => {
                        const unlocked = earnedStageNums.has(stage.stageNumber) || isCourseDone;
                        return (
                          <div
                            key={stage.stageKey}
                            className={`roadmap-stage-pill ${unlocked ? 'earned' : 'locked'}`}
                            title={`${stage.title} — ${stage.rewardName}`}
                          >
                            <img src={stage.image} alt={stage.rewardName} />
                            <div>
                              <small>Stage {stage.stageNumber}</small>
                              <strong>{stage.rewardName}</strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="progress-section ocean-card">
          <h3>
            My Batches ({earnedBadgesCount}/{badges.length}) <AppIcon icon="twemoji:military-medal" />
          </h3>
          <div className="badges-grid">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`badge-item ${b.earned ? 'earned' : 'locked'} ${
                  b.tier === 'diamond' ? 'diamond' : ''
                }`}
                title={b.description || b.requirement}
              >
                <div className="icon">
                  {b.image ? (
                    <img src={b.image} alt={b.title} className="badge-img" />
                  ) : (
                    <AppIcon icon={b.icon} />
                  )}
                </div>
                <p className="badge-title">{b.name || b.title}</p>
                <span className="badge-req">{b.description || b.requirement}</span>
                <span className={`badge-pill ${b.earned ? 'unlocked' : 'pending'}`}>
                  {b.earned ? 'Unlocked!' : 'Locked'}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="progress-section ocean-card">
          <h3>
            Subject Mastery <AppIcon icon="twemoji:books" />
          </h3>
          <div className="subject-progress">
            {Object.entries(progress.subjectProgress || {}).map(([subject, data]) => (
              <div key={subject} className="sub-prog-item">
                <div className="prog-label">
                  <span>{subject}</span>
                  <span>{data.percentage}%</span>
                </div>
                <div className="prog-bar">
                  <div
                    className="fill"
                    style={{ width: `${data.percentage}%`, background: data.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="progress-section ocean-card">
          <h3>
            Activity Map Scores <AppIcon icon="twemoji:memo" />
          </h3>
          {recentScores.length === 0 ? (
            <p className="no-scores-msg">
              No Activity Map stages completed yet. Study your course modules and pass Stage 1 on the
              Activity Map!
            </p>
          ) : (
            <div className="scored-activities-list">
              {recentScores.map((entry, idx) => {
                const stageMeta = entry.stageNumber ? getOceanStageMeta(entry.stageNumber) : null;
                return (
                  <div key={`${entry.title}-${idx}`} className="scored-activity-row">
                    <div className="scored-act-main">
                      <strong>{entry.title}</strong>
                      <span>
                        {entry.subject || 'General'}
                        {entry.stageReward ? ` • ${entry.stageReward} Batch` : ''}
                      </span>
                    </div>
                    <div className="scored-act-right">
                      <span className="scored-pct-badge">{entry.percentage}%</span>
                      {stageMeta?.image ? (
                        <img
                          src={stageMeta.image}
                          alt={stageMeta.rewardName}
                          className="scored-stage-thumb"
                          title={`${stageMeta.rewardName} Batch`}
                        />
                      ) : (
                        <AppIcon icon="twemoji:trophy" className="scored-medal-icon" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Progress;
