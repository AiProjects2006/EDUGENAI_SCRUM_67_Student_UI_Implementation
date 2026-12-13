import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useProgress } from '../../../context/ProgressContext';
import { useUser } from '../../../context/UserContext';
import { useOceanAudio } from '../../../context/AudioContext';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { fetchPublishedCourses, fetchCourseModules } from '../../../services/CourseService';
import {
  fetchStudentEnrollments,
  getCourseEnrollmentInfo
} from '../../../services/EnrollmentService';
import { fetchStudentCourseProgress } from '../../../services/ProgressService';
import {
  OCEAN_STAGES,
  getCourseStageProgress,
  getCourseStageSummary,
  getOceanStageMeta
} from '../activity-map/oceanStages';
import './Progress.css';

const ACTIVE_ENROLLMENT_STATUSES = new Set([
  'ACTIVE',
  'ACCEPTED',
  'APPROVED',
  'COMPLETED'
]);

const normalizeCourseTitle = (value = '') => String(value || '').trim().toLowerCase();

const getCourseId = (course = {}) => course.courseId ?? course.id ?? null;

const getCourseTitle = (course = {}) =>
  String(course.title || course.name || course.courseTitle || '').trim();

const getCourseMatchIndex = (courses, candidate) => {
  const candidateId = getCourseId(candidate);
  const candidateTitle = normalizeCourseTitle(getCourseTitle(candidate));

  return courses.findIndex((course) => {
    const courseId = getCourseId(course);
    const sameId =
      candidateId !== null &&
      candidateId !== undefined &&
      String(candidateId) !== '' &&
      courseId !== null &&
      courseId !== undefined &&
      String(courseId) === String(candidateId);

    const sameTitle =
      candidateTitle && candidateTitle === normalizeCourseTitle(getCourseTitle(course));

    return Boolean(sameId || sameTitle);
  });
};

/**
 * Build the course list used by the progress page. Active enrollments are the
 * primary source; locally recorded Activity Map results keep a course visible
 * while service data is being refreshed.
 */
const buildCourseCandidates = ({
  enrollments = [],
  courses = [],
  user,
  completedMap = {}
}) => {
  const publishedCourses = Array.isArray(courses) ? courses : [];
  const candidates = [];

  const addCandidate = (candidate = {}) => {
    const courseId = getCourseId(candidate);
    const title = getCourseTitle(candidate);

    if (
      (courseId === null || courseId === undefined || String(courseId) === '') &&
      !title
    ) {
      return;
    }

    const normalized = {
      ...candidate,
      id: courseId || candidate.id || title,
      courseId: courseId || null,
      title: title || 'Untitled Course',
      subject: candidate.subject || candidate.subjectName || 'General',
      image: candidate.image || 'twemoji:books',
      thumbnailUrl: candidate.thumbnailUrl || candidate.thumbnail || null
    };

    const existingIndex = getCourseMatchIndex(candidates, normalized);

    if (existingIndex === -1) {
      candidates.push(normalized);
    } else {
      candidates[existingIndex] = {
        ...candidates[existingIndex],
        ...normalized
      };
    }
  };

  (Array.isArray(enrollments) ? enrollments : [])
    .filter((enrollment) =>
      ACTIVE_ENROLLMENT_STATUSES.has(String(enrollment?.status || '').toUpperCase())
    )
    .forEach((enrollment) => {
      const matchingCourse = publishedCourses.find((course) => {
        const courseId = getCourseId(course);
        const sameId =
          courseId &&
          enrollment.courseId &&
          String(courseId) === String(enrollment.courseId);
        const courseTitle = normalizeCourseTitle(getCourseTitle(course));
        const sameTitle =
          courseTitle &&
          courseTitle === normalizeCourseTitle(enrollment.courseTitle);

        return Boolean(sameId || sameTitle);
      });

      addCandidate({
        ...matchingCourse,
        ...enrollment,
        courseId: enrollment.courseId || getCourseId(matchingCourse),
        title: enrollment.courseTitle || getCourseTitle(matchingCourse),
        subject: enrollment.subjectName || matchingCourse?.subject || 'General',
        enrollmentStatus: enrollment.status
      });
    });

  // Keep locally completed Activity Map courses visible during service delays.
  Object.values(completedMap || {}).forEach((entry) => {
    if (!entry?.courseId && !entry?.courseTitle) return;

    const matchingCourse = publishedCourses.find((course) => {
      if (entry.courseId && getCourseId(course)) {
        return String(getCourseId(course)) === String(entry.courseId);
      }

      return (
        normalizeCourseTitle(getCourseTitle(course)) ===
        normalizeCourseTitle(entry.courseTitle)
      );
    });

    addCandidate({
      ...matchingCourse,
      courseId: entry.courseId || getCourseId(matchingCourse),
      title: entry.courseTitle || getCourseTitle(matchingCourse),
      subject: entry.subject || matchingCourse?.subject || 'General',
      enrollmentStatus: 'IN_PROGRESS'
    });
  });

  // A profile may contain courses before the Enrollment Service responds.
  if (candidates.length === 0 && Array.isArray(user?.courses)) {
    user.courses.forEach((course) =>
      addCandidate({ ...course, enrollmentStatus: 'IN_PROGRESS' })
    );
  }

  return candidates;
};

const getStageNumber = (entryKey, entry = {}) => {
  const stageNumber = Number(entry.stageNumber);

  if (stageNumber >= 1 && stageNumber <= OCEAN_STAGES.length) {
    return stageNumber;
  }

  if (entry.stageRewardId) {
    const matchingStage = OCEAN_STAGES.find(
      (stage) => stage.rewardBadgeId === entry.stageRewardId
    );
    if (matchingStage) return matchingStage.stageNumber;
  }

  const keyMatch = String(entryKey).match(/stage-quest-([1-5])$/);
  return keyMatch ? Number(keyMatch[1]) : null;
};

const getEarnedStageEntries = ({
  completedMap = {},
  courseId,
  courseTitle,
  moduleIds = []
}) => {
  const targetCourseId =
    courseId === null || courseId === undefined ? '' : String(courseId);
  const targetCourseTitle = normalizeCourseTitle(courseTitle);
  const targetModuleIds = new Set(
    (Array.isArray(moduleIds) ? moduleIds : []).map((id) => String(id))
  );
  const stageEntries = {};

  Object.entries(completedMap || {}).forEach(([entryKey, entry]) => {
    if (!entry || (!entry.passed && Number(entry.percentage || 0) < 40)) return;

    const entryCourseId =
      entry.courseId === null || entry.courseId === undefined
        ? ''
        : String(entry.courseId);
    const entryCourseTitle = normalizeCourseTitle(entry.courseTitle);
    const entryModuleId =
      entry.moduleId === null || entry.moduleId === undefined
        ? ''
        : String(entry.moduleId);
    const keyCourseMatch = String(entryKey).match(/^course-(.+)-stage-quest-[1-5]$/);

    let belongsToCourse = false;

    if (targetCourseId) {
      belongsToCourse = entryCourseId
        ? entryCourseId === targetCourseId
        : Boolean(keyCourseMatch && keyCourseMatch[1] === targetCourseId);
    }

    if (
      !belongsToCourse &&
      targetCourseTitle &&
      entryCourseTitle &&
      (!targetCourseId || !entryCourseId)
    ) {
      belongsToCourse = targetCourseTitle === entryCourseTitle;
    }

    if (!belongsToCourse && targetModuleIds.size && entryModuleId && !entryCourseId) {
      belongsToCourse = targetModuleIds.has(entryModuleId);
    }

    if (!targetCourseId && !targetCourseTitle && !targetModuleIds.size) {
      belongsToCourse = true;
    }

    if (!belongsToCourse) return;

    const stageNumber = getStageNumber(entryKey, entry);
    if (!stageNumber) return;

    const previous = stageEntries[stageNumber];
    if (!previous || Number(entry.percentage || 0) > Number(previous.percentage || 0)) {
      stageEntries[stageNumber] = entry;
    }
  });

  return stageEntries;
};

const Progress = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { progress } = useProgress();
  const { triggerMascotVoice } = useOceanAudio();

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [courseRows, setCourseRows] = useState([]);
  const [courseRowsLoading, setCourseRowsLoading] = useState(true);

  const completedMap = progress?.completedMapActivities || {};
  const badges = progress?.badges || [];
  const earnedBadgesCount = badges.filter((badge) => badge.earned).length;

  const completedMapEntries = Object.values(completedMap);
  const mapStagesCleared = Math.max(
    Number(progress?.mapActivitiesDone || 0),
    completedMapEntries.filter(
      (entry) => entry && (entry.passed || Number(entry.percentage || 0) >= 40)
    ).length
  );

  useEffect(() => {
    let active = true;

    const loadProgressCourses = async () => {
      setCourseRowsLoading(true);

      try {
        const [courseList, enrollmentList] = await Promise.all([
          fetchPublishedCourses().catch(() => []),
          fetchStudentEnrollments(user).catch(() => [])
        ]);

        if (!active) return;

        const safeCourses = Array.isArray(courseList) ? courseList : [];
        const safeEnrollments = Array.isArray(enrollmentList) ? enrollmentList : [];

        setCourses(safeCourses);
        setEnrollments(safeEnrollments);

        const candidates = buildCourseCandidates({
          enrollments: safeEnrollments,
          courses: safeCourses,
          user,
          completedMap
        });

        const rows = await Promise.all(
          candidates.map(async (course) => {
            const courseId = getCourseId(course);
            const numericCourseId = Number(courseId);
            const hasServiceCourseId =
              Number.isFinite(numericCourseId) && numericCourseId > 0;

            const [courseProgress, modules] = await Promise.all([
              fetchStudentCourseProgress(
                hasServiceCourseId ? numericCourseId : null,
                user
              ).catch(() => null),
              hasServiceCourseId
                ? fetchCourseModules(numericCourseId).catch(() => [])
                : Promise.resolve([])
            ]);

            return {
              ...course,
              backendProgress: courseProgress,
              moduleIds: (Array.isArray(modules) ? modules : [])
                .map((module) => module.moduleId || module.id)
                .filter(Boolean)
            };
          })
        );

        if (active) setCourseRows(rows);
      } catch (error) {
        console.error('Failed to load progress courses:', error);
        if (active) setCourseRows([]);
      } finally {
        if (active) setCourseRowsLoading(false);
      }
    };

    loadProgressCourses();
    window.addEventListener('focus', loadProgressCourses);
    window.addEventListener('enrollmentsUpdated', loadProgressCourses);

    return () => {
      active = false;
      window.removeEventListener('focus', loadProgressCourses);
      window.removeEventListener('enrollmentsUpdated', loadProgressCourses);
    };
  }, [user, progress?.completedMapActivities]);

  useEffect(() => {
    triggerMascotVoice(
      "Let's look at your amazing progress and unlocked batches! Keep swimming forward!"
    );
  }, [triggerMascotVoice]);

  const roadmapCourses = useMemo(
    () =>
      courses.filter((course) => {
        const { state } = getCourseEnrollmentInfo(enrollments, course);
        if (state === 'ACCEPTED' || state === 'COMPLETED') return true;

        const summary = getCourseStageSummary({
          courseId: course.courseId || course.id,
          courseTitle: course.title,
          completedMap
        });

        return summary.stagesCompleted > 0;
      }),
    [courses, enrollments, completedMap]
  );

  const completedCoursesCount = Math.max(
    Number(progress?.coursesCompleted || 0),
    Object.keys(progress?.completedCourses || {}).length,
    roadmapCourses.filter((course) => {
      const { state } = getCourseEnrollmentInfo(enrollments, course);
      const summary = getCourseStageSummary({
        courseId: course.courseId || course.id,
        courseTitle: course.title,
        completedMap
      });
      return state === 'COMPLETED' || summary.isCourseCompleted;
    }).length
  );

  const recentScores = useMemo(() => {
    if (Array.isArray(progress?.recentScores) && progress.recentScores.length > 0) {
      return progress.recentScores.slice(0, 8);
    }

    return completedMapEntries
      .slice()
      .sort(
        (a, b) =>
          new Date(b.completedAt || 0).getTime() -
          new Date(a.completedAt || 0).getTime()
      )
      .slice(0, 8);
  }, [progress?.recentScores, completedMap]);

  const courseCards = useMemo(
    () =>
      courseRows.map((course) => {
        const moduleIds = course.moduleIds || [];
        const completedStages = getCourseStageProgress({
          completedMap,
          courseId: getCourseId(course),
          courseTitle: getCourseTitle(course),
          moduleIds
        });
        const stageEntries = getEarnedStageEntries({
          completedMap,
          courseId: getCourseId(course),
          courseTitle: getCourseTitle(course),
          moduleIds
        });

        const backendProgress = course.backendProgress;
        const backendPercentage = Number(backendProgress?.completionPercentage);
        const stagePercentage = Math.round(
          (completedStages.length / OCEAN_STAGES.length) * 100
        );
        const coursePercentage = Number.isFinite(backendPercentage)
          ? Math.max(
              0,
              Math.min(100, Math.max(Math.round(backendPercentage), stagePercentage))
            )
          : stagePercentage;

        const completedModules = Number(backendProgress?.completedModules || 0);
        const totalModules =
          moduleIds.length || Number(backendProgress?.totalModules || 0);

        return {
          ...course,
          completedStages,
          coursePercentage,
          completedModules,
          totalModules,
          batches: OCEAN_STAGES.map((stage) => ({
            ...stage,
            earned: completedStages.includes(stage.stageNumber),
            score: stageEntries[stage.stageNumber]?.percentage ?? null
          }))
        };
      }),
    [courseRows, completedMap]
  );

  const earnedCourseBatchCount = courseCards.reduce(
    (total, course) => total + course.completedStages.length,
    0
  );
  const totalCourseBatchCount = courseCards.length * OCEAN_STAGES.length;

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
            <h4>Average Score</h4>
            <p>{Math.round(Number(progress?.averageScore || 0))}%</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon">
            <AppIcon icon="twemoji:trophy" />
          </div>
          <div className="stat-info">
            <h4>Course Batches Earned</h4>
            <p>
              {courseRowsLoading
                ? '—'
                : `${earnedCourseBatchCount}/${totalCourseBatchCount}`}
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
              <button
                type="button"
                className="ocean-btn"
                onClick={() => navigate('/courses')}
              >
                Browse Courses &rarr;
              </button>
            </div>
          ) : (
            <div className="course-roadmap-list">
              {roadmapCourses.map((course) => {
                const courseId = course.courseId || course.id;
                const { state: enrollmentState } = getCourseEnrollmentInfo(
                  enrollments,
                  course
                );
                const summary = getCourseStageSummary({
                  courseId,
                  courseTitle: course.title,
                  completedMap
                });
                const isCourseDone =
                  enrollmentState === 'COMPLETED' ||
                  summary.isCourseCompleted ||
                  Boolean(progress?.completedCourses?.[String(courseId)]) ||
                  Boolean(progress?.completedCourses?.[course.title]);
                const earnedStageNumbers = new Set(
                  summary.earnedBadges.map((badge) => badge.stageNumber)
                );
                const percentage = Math.round(
                  (summary.stagesCompleted / OCEAN_STAGES.length) * 100
                );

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
                        <span
                          className={`course-roadmap-status ${isCourseDone ? 'done' : ''}`}
                        >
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
                      <div
                        className="course-roadmap-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="course-roadmap-stages">
                      {OCEAN_STAGES.map((stage) => {
                        const unlocked =
                          earnedStageNumbers.has(stage.stageNumber) || isCourseDone;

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
            My Batches ({earnedBadgesCount}/{badges.length}){' '}
            <AppIcon icon="twemoji:military-medal" />
          </h3>

          <div className="badges-grid">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`badge-item ${badge.earned ? 'earned' : 'locked'} ${
                  badge.tier === 'diamond' ? 'diamond' : ''
                }`}
                title={badge.description || badge.requirement}
              >
                <div className="icon">
                  {badge.image ? (
                    <img
                      src={badge.image}
                      alt={badge.title || badge.name || 'Badge'}
                      className="badge-img"
                    />
                  ) : (
                    <AppIcon icon={badge.icon || 'twemoji:trophy'} />
                  )}
                </div>
                <p className="badge-title">{badge.name || badge.title}</p>
                <span className="badge-req">
                  {badge.description || badge.requirement}
                </span>
                <span className={`badge-pill ${badge.earned ? 'unlocked' : 'pending'}`}>
                  {badge.earned ? 'Unlocked!' : 'Locked'}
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
            {Object.entries(progress?.subjectProgress || {}).map(([subject, data]) => (
              <div key={subject} className="sub-prog-item">
                <div className="prog-label">
                  <span>{subject}</span>
                  <span>{data.percentage}%</span>
                </div>
                <div className="prog-bar">
                  <div
                    className="fill"
                    style={{
                      width: `${data.percentage}%`,
                      background: data.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="progress-section glass-panel course-progress-section">
          <div className="course-progress-section-heading">
            <div>
              <h3>
                Progress by Course <AppIcon icon="twemoji:books" />
              </h3>
              <p>
                Each course has its own five-stage path. Earn a batch by scoring 40% or higher
                on that stage.
              </p>
            </div>
            <span className="course-count-pill">
              {courseCards.length} {courseCards.length === 1 ? 'course' : 'courses'}
            </span>
          </div>

          {courseRowsLoading ? (
            <div className="course-progress-empty">
              <div className="progress-loading-orbit">
                <AppIcon icon="twemoji:compass" />
              </div>
              <p>Loading your course progress...</p>
            </div>
          ) : courseCards.length === 0 ? (
            <div className="course-progress-empty">
              <AppIcon icon="twemoji:compass" />
              <p>No active courses yet. Request enrollment from Courses to start earning batches.</p>
            </div>
          ) : (
            <div className="course-progress-list">
              {courseCards.map((course) => (
                <article
                  className="course-progress-card"
                  key={`${getCourseId(course) || 'course'}-${normalizeCourseTitle(
                    course.title
                  )}`}
                >
                  <div className="course-progress-card-header">
                    <div className="course-progress-title-wrap">
                      <div className="course-progress-icon">
                        {course.thumbnailUrl ? (
                          <img src={course.thumbnailUrl} alt="" />
                        ) : (
                          <AppIcon icon={course.image || 'twemoji:books'} />
                        )}
                      </div>
                      <div>
                        <span className="course-progress-eyebrow">COURSE JOURNEY</span>
                        <h4>{course.title}</h4>
                        <p>
                          {course.subject || 'General'}
                          {course.gradeLevel ? ` • ${course.gradeLevel}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="course-progress-percent">
                      {course.coursePercentage}%
                    </span>
                  </div>

                  <div
                    className="course-progress-track"
                    aria-label={`${course.coursePercentage}% course progress`}
                  >
                    <span style={{ width: `${course.coursePercentage}%` }} />
                  </div>

                  <div className="course-progress-meta">
                    <span>
                      <AppIcon icon="twemoji:books" />{' '}
                      {course.totalModules > 0
                        ? `${course.completedModules}/${course.totalModules} modules`
                        : 'Course content'}
                    </span>
                    <span>
                      <AppIcon icon="twemoji:trophy" />{' '}
                      {course.completedStages.length}/5 batches earned
                    </span>
                  </div>

                  <div
                    className="course-batches-grid"
                    aria-label={`${course.title} batches`}
                  >
                    {course.batches.map((batch) => (
                      <div
                        className={`course-batch ${batch.earned ? 'earned' : 'locked'}`}
                        key={batch.rewardBadgeId || batch.stageNumber}
                      >
                        <div className="course-batch-image-wrap">
                          <img
                            src={batch.image}
                            alt={batch.rewardName || `Stage ${batch.stageNumber}`}
                            className="course-batch-image"
                          />
                          {!batch.earned && (
                            <span className="course-batch-lock">
                              <AppIcon icon="twemoji:locked" />
                            </span>
                          )}
                        </div>
                        <div className="course-batch-copy">
                          <strong>{batch.rewardName}</strong>
                          <small>
                            Stage {batch.stageNumber}
                            {batch.score !== null ? ` • ${batch.score}%` : ''}
                          </small>
                        </div>
                        <span className="course-batch-status">
                          {batch.earned ? 'Earned' : 'Locked'}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="progress-section glass-panel">
          <h3>
            Activity Map Scores <AppIcon icon="twemoji:memo" />
          </h3>

          {recentScores.length === 0 ? (
            <p className="no-scores-msg">
              No Activity Map stages completed yet. Study your course modules and pass Stage 1
              on the Activity Map!
            </p>
          ) : (
            <div className="scored-activities-list">
              {recentScores.map((entry, index) => {
                const stageMeta = entry.stageNumber
                  ? getOceanStageMeta(entry.stageNumber)
                  : null;

                return (
                  <div
                    key={`${entry.title || 'activity'}-${index}`}
                    className="scored-activity-row"
                  >
                    <div className="scored-act-main">
                      <strong>{entry.title || 'Activity'}</strong>
                      <span>
                        {entry.subject || 'General'}
                        {entry.stageReward ? ` • ${entry.stageReward} Batch` : ''}
                      </span>
                    </div>
                    <div className="scored-act-right">
                      <span className="scored-pct-badge">
                        {Number(entry.percentage || 0)}%
                      </span>
                      {stageMeta?.image ? (
                        <img
                          src={stageMeta.image}
                          alt={stageMeta.rewardName}
                          className="scored-stage-thumb"
                          title={`${stageMeta.rewardName} Batch`}
                        />
                      ) : (
                        <AppIcon
                          icon="twemoji:trophy"
                          className="scored-medal-icon"
                        />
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
