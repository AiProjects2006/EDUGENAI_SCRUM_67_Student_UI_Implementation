import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../../../context/UserContext';
import { useOceanAudio } from '../../../context/AudioContext';
import { AppIcon } from '../../common/AppIcon/AppIcon';
import Profile from '../../../features/primary/profile/Profile';
import {
  LEARNING_STYLE_OPTIONS,
  DIFFICULTY_OPTIONS,
  fetchStudentLearningPreference,
  saveStudentLearningPreference
} from '../../../services/RecommendationService';
<<<<<<< Updated upstream
=======
import {
  fetchStudentNotifications,
  markAllStudentNotificationsRead,
  markStudentNotificationRead
} from '../../../services/NotificationService';
import {
  fetchStudentSettings,
  saveStudentSettings
} from '../../../services/SettingsService';
>>>>>>> Stashed changes
import './TopNavigation.css';

const TopNavigation = () => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser } = useUser();
<<<<<<< Updated upstream
=======
  const audio = useOceanAudio();
>>>>>>> Stashed changes
  const navRightRef = useRef(null);

  const [activeNotifications, setActiveNotifications] = useState([]);
  const [notifSource, setNotifSource] = useState('fallback');
  const [notifLoading, setNotifLoading] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState({
    voiceGuidanceEnabled: user.voiceGuidanceEnabled ?? true,
    ambientMusicEnabled: user.ambientMusicEnabled ?? true,
    missionRemindersEnabled: user.missionRemindersEnabled ?? true
  });
  const [prefStyle, setPrefStyle] = useState(user.learningStyle || 'INTERACTIVE');
  const [prefDifficulty, setPrefDifficulty] = useState(user.difficultyLevel || 'ADAPTIVE');
  const [savingSettings, setSavingSettings] = useState(false);

  const loadNotifications = useCallback(async () => {
    setNotifLoading(true);
    try {
      const result = await fetchStudentNotifications(user);
      const rawItems = Array.isArray(result?.items) ? result.items : [];
      const missionsEnabled = user.missionRemindersEnabled ?? true;
      const filtered = missionsEnabled
        ? rawItems
        : rawItems.filter((item) => !/MISSION|REMINDER/i.test(item.eventType || ''));
      setActiveNotifications(filtered);
      setNotifSource(result?.source || 'fallback');
    } finally {
      setNotifLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 20000);
    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('edugenai_channel');
        channel.onmessage = (evt) => {
          if (evt?.data?.type === 'NOTIFICATION_SENT' || evt?.data?.type === 'ENROLLMENTS_UPDATED') {
            loadNotifications();
          }
        };
      }
    } catch {
      // BroadcastChannel unavailable
    }
    return () => {
      clearInterval(interval);
      if (channel) channel.close();
    };
  }, [loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRightRef.current && !navRightRef.current.contains(event.target)) {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleProfile = () => {
    setProfileOpen(!profileOpen);
    setNotificationsOpen(false);
  };

  const toggleNotifications = () => {
    const nextOpen = !notificationsOpen;
    setNotificationsOpen(nextOpen);
    setProfileOpen(false);
    if (nextOpen) {
      loadNotifications();
    }
  };

<<<<<<< Updated upstream
  const [activeNotifications, setActiveNotifications] = useState([
    { id: 1, type: 'learning', icon: 'twemoji:brain', title: 'Time for Math!', message: "Bubbles says let's do a quest!", time: 'Just now', actionText: "Let's Go!", actionPath: '/courses' },
    { id: 2, type: 'subscription', icon: 'twemoji:locked-with-key', title: 'Unlock More Ocean', message: 'Ask your parents to renew your Ocean Pass.', time: '1 day ago', actionText: "View Profile", actionPath: 'profile' }
  ]);

  const [alerts, setAlerts] = useState({ 
    missions: user.missionRemindersEnabled ?? true 
  });
  const [prefStyle, setPrefStyle] = useState(user.learningStyle || 'INTERACTIVE');
  const [prefDifficulty, setPrefDifficulty] = useState(user.difficultyLevel || 'ADAPTIVE');

  useEffect(() => {
    if (settingsOpen) {
      setAlerts({
        missions: user.missionRemindersEnabled ?? true
      });
      fetchStudentLearningPreference(user)
        .then((pref) => {
          if (pref?.learningStyle) setPrefStyle(pref.learningStyle);
          if (pref?.difficultyLevel) setPrefDifficulty(pref.difficultyLevel);
        })
        .catch(() => {});
    }
  }, [settingsOpen, user.missionRemindersEnabled, user]);
=======
  useEffect(() => {
    if (!settingsOpen) return;
    setSettingsDraft({
      voiceGuidanceEnabled: user.voiceGuidanceEnabled ?? true,
      ambientMusicEnabled: user.ambientMusicEnabled ?? true,
      missionRemindersEnabled: user.missionRemindersEnabled ?? true
    });
    fetchStudentSettings(user)
      .then((res) => {
        if (!res?.data) return;
        setSettingsDraft({
          voiceGuidanceEnabled: res.data.voiceGuidanceEnabled ?? true,
          ambientMusicEnabled: res.data.ambientMusicEnabled ?? true,
          missionRemindersEnabled: res.data.missionRemindersEnabled ?? true
        });
      })
      .catch(() => {});

    fetchStudentLearningPreference(user)
      .then((pref) => {
        if (pref?.learningStyle) setPrefStyle(pref.learningStyle);
        if (pref?.difficultyLevel) setPrefDifficulty(pref.difficultyLevel);
      })
      .catch(() => {});
  }, [settingsOpen, user]);

  const handleNotificationAction = async (notification) => {
    setActiveNotifications((prev) => prev.filter((n) => n.id !== notification.id));
    setNotificationsOpen(false);
    await markStudentNotificationRead(notification, user);
    if (notification.actionPath === 'profile') {
      setProfileModalOpen(true);
    } else if (notification.actionPath) {
      navigate(notification.actionPath);
    }
  };

  const handleMarkAllRead = async () => {
    const current = activeNotifications;
    setActiveNotifications([]);
    setNotificationsOpen(false);
    await markAllStudentNotificationsRead(current, user);
  };

  const handleSaveSettings = async () => {
    if (savingSettings) return;
    setSavingSettings(true);
    try {
      await Promise.all([
        saveStudentSettings(user, {
          theme: user.theme || 'daytime',
          avatar: user.avatar || 'twemoji:boy',
          voiceGuidanceEnabled: settingsDraft.voiceGuidanceEnabled,
          ambientMusicEnabled: settingsDraft.ambientMusicEnabled,
          missionRemindersEnabled: settingsDraft.missionRemindersEnabled
        }),
        saveStudentLearningPreference(user, {
          learningStyle: prefStyle,
          difficultyLevel: prefDifficulty
        })
      ]);

      updateUser({
        voiceGuidanceEnabled: settingsDraft.voiceGuidanceEnabled,
        ambientMusicEnabled: settingsDraft.ambientMusicEnabled,
        missionRemindersEnabled: settingsDraft.missionRemindersEnabled,
        learningStyle: prefStyle,
        difficultyLevel: prefDifficulty
      });

      if (audio?.setVoicePreference) {
        audio.setVoicePreference(settingsDraft.voiceGuidanceEnabled);
      }
      if (audio?.setBgmPreference) {
        audio.setBgmPreference(settingsDraft.ambientMusicEnabled);
      }

      setSettingsOpen(false);
    } finally {
      setSavingSettings(false);
    }
  };
>>>>>>> Stashed changes

  return (
    <>
      <nav className="top-navigation">
        {location.pathname !== '/activity' && (
          <div className="nav-bubbles">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-bubble ${isActive ? 'active' : ''}`}>
              <span className="icon"><AppIcon icon="twemoji:house" /></span>
              <span className="label">Dashboard</span>
            </NavLink>
            <NavLink to="/courses" className={({ isActive }) => `nav-bubble ${isActive ? 'active' : ''}`}>
              <span className="icon"><AppIcon icon="twemoji:books" /></span>
              <span className="label">Courses</span>
            </NavLink>
            <NavLink to="/recommendations" className={({ isActive }) => `nav-bubble ${isActive ? 'active' : ''}`}>
              <span className="icon"><AppIcon icon="twemoji:direct-hit" /></span>
              <span className="label">Recommendations</span>
            </NavLink>
            <NavLink to="/progress" className={({ isActive }) => `nav-bubble ${isActive ? 'active' : ''}`}>
              <span className="icon"><AppIcon icon="twemoji:chart-increasing" /></span>
              <span className="label">My Progress</span>
            </NavLink>
            <NavLink to="/saved" className={({ isActive }) => `nav-bubble ${isActive ? 'active' : ''}`}>
              <span className="icon"><AppIcon icon="twemoji:star" /></span>
              <span className="label">Saved</span>
            </NavLink>
          </div>
        )}

        <div className="nav-right" ref={navRightRef}>
          <div className="notification-container" style={{ position: 'relative' }}>
            <button className="nav-bubble notification-btn" onClick={toggleNotifications} aria-label="Notifications">
              <span className="icon"><AppIcon icon="twemoji:bell" /></span>
              {activeNotifications.length > 0 && <span className="badge">{activeNotifications.length}</span>}
            </button>
            {notificationsOpen && (
              <div className="profile-dropdown glass-panel" style={{ width: '320px', right: '-10px', top: '70px', padding: '0' }}>
                <div
                  className="dropdown-header"
                  style={{
                    padding: '14px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'default'
                  }}
                >
                  <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AppIcon icon="twemoji:bell" /> Notifications
                  </h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        background: notifSource === 'live' ? 'rgba(52,211,153,0.22)' : 'rgba(255,255,255,0.14)',
                        color: notifSource === 'live' ? '#6ee7b7' : '#e2e8f0'
                      }}
                    >
                      {notifSource === 'live' ? 'Live' : 'Offline'}
                    </span>
                    <button
                      type="button"
                      onClick={loadNotifications}
                      disabled={notifLoading}
                      style={{
                        background: 'rgba(255,255,255,0.14)',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                        padding: '3px 7px',
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                      title="Refresh notifications"
                    >
                      {notifLoading ? '...' : '↻'}
                    </button>
                  </div>
                </div>
                <div className="notifications-list" style={{ maxHeight: '390px', overflowY: 'auto', padding: '10px' }}>
                  {activeNotifications.length === 0 ? (
                    <div style={{ padding: '22px', textAlign: 'center', opacity: 0.8 }}>
                      All caught up! No new alerts right now.
                    </div>
                  ) : (
                    activeNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        style={{
                          background: 'rgba(255,255,255,0.1)',
                          borderRadius: '15px',
                          padding: '14px',
                          marginBottom: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                          borderLeft: `4px solid ${notification.accent || '#ef476f'}`
                        }}
                      >
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <div style={{ fontSize: '1.8rem', flexShrink: 0 }}>
                            <AppIcon icon={notification.icon || 'twemoji:bell'} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                              <strong style={{ fontSize: '0.96rem', color: 'var(--golden-yellow)' }}>
                                {notification.title}
                              </strong>
                              <span style={{ fontSize: '0.7rem', opacity: 0.75, whiteSpace: 'nowrap' }}>
                                {notification.time}
                              </span>
                            </div>
                            <p style={{ fontSize: '0.86rem', margin: 0, opacity: 0.92, lineHeight: 1.35 }}>
                              {notification.message}
                            </p>
                          </div>
                        </div>
                        {notification.actionText && (
                          <button
                            className="btn-primary"
                            style={{ padding: '8px 14px', fontSize: '0.92rem', width: '100%', borderRadius: '12px' }}
                            onClick={() => handleNotificationAction(notification)}
                          >
                            {notification.actionText}
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
                {activeNotifications.length > 0 && (
                  <div
                    style={{
                      padding: '10px',
                      textAlign: 'center',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: 'rgba(0,0,0,0.22)',
                      borderBottomLeftRadius: '15px',
                      borderBottomRightRadius: '15px'
                    }}
                    onClick={handleMarkAllRead}
                  >
                    Mark All Read
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="profile-container">
            <button className="nav-bubble profile-btn" onClick={toggleProfile} style={{ padding: 0 }}>
              <span className="icon" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {user.avatar && (user.avatar.startsWith('data:') || user.avatar.startsWith('http')) ? (
                  <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <AppIcon icon={user.avatar || 'twemoji:bust-in-silhouette'} />
                )}
              </span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown glass-panel">
                <div className="dropdown-header" onClick={() => { setProfileModalOpen(true); setProfileOpen(false); }}>
                  <div className="avatar">
                    {user.avatar && (user.avatar.startsWith('data:') || user.avatar.startsWith('http')) ? (
                      <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <AppIcon icon={user.avatar || 'twemoji:bust-in-silhouette'} />
                    )}
                  </div>
                  <div className="user-info">
                    <h4>{user.fullName || 'Alex Explorer'}</h4>
                    <p>{user.grade || 'Grade 4'}</p>
                  </div>
                  <span className="go-icon" style={{ marginLeft: 'auto', fontSize: '1.2rem' }}>›</span>
                </div>
                <ul className="dropdown-menu">
                  <li onClick={() => { setSettingsOpen(true); setProfileOpen(false); }} style={{ cursor: 'pointer', padding: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <AppIcon icon="twemoji:gear" /> My Settings
                  </li>
                  <li className="logout" onClick={() => {
                    sessionStorage.clear();
<<<<<<< Updated upstream
                    localStorage.removeItem('ocean_progress'); 
                    navigate('/login'); 
                    setProfileOpen(false); 
=======
                    localStorage.removeItem('ocean_progress');
                    navigate('/login');
                    setProfileOpen(false);
>>>>>>> Stashed changes
                  }}>Logout</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </nav>

      {settingsOpen && (
        <div
          className="settings-modal-overlay"
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="settings-modal-content glass-panel"
            style={{ width: '90%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', padding: '28px', borderRadius: '20px', position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'white' }} onClick={() => setSettingsOpen(false)}>×</button>
            <h2 style={{ textAlign: 'center', marginBottom: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}><AppIcon icon="twemoji:gear" /> My Secret Base</h2>

            <div className="settings-section" style={{ marginBottom: '22px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AppIcon icon="twemoji:artist-palette" /> World Theme</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  className="btn-primary"
                  onClick={() => updateUser({ theme: 'daytime' })}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', backgroundColor: '#4facfe',
                    border: user.theme === 'daytime' ? '3px solid #ffdc5d' : '3px solid transparent'
                  }}
                >
                  <AppIcon icon="twemoji:sun" /> Daytime Ocean
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => updateUser({ theme: 'midnight' })}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', backgroundColor: '#1a2a6c', color: 'white',
                    border: user.theme === 'midnight' ? '3px solid #00f2fe' : '3px solid transparent'
                  }}
                >
                  <AppIcon icon="twemoji:crescent-moon" /> Midnight Ocean
                </button>
              </div>
            </div>

            <div className="settings-section" style={{ marginBottom: '22px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AppIcon icon="twemoji:bust-in-silhouette" /> My Avatar</h3>
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                {['twemoji:boy', 'twemoji:girl', 'twemoji:turtle', 'twemoji:dolphin', 'twemoji:octopus'].map((avatarIcon) => (
                  <div
                    key={avatarIcon}
                    onClick={() => updateUser({ avatar: avatarIcon })}
                    style={{
                      width: '58px', height: '58px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)',
                      display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '30px', cursor: 'pointer',
                      border: user.avatar === avatarIcon ? '3px solid #00f2fe' : '3px solid transparent',
                      transition: 'transform 0.2s'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  >
                    <AppIcon icon={avatarIcon} />
                  </div>
                ))}
              </div>
            </div>

            <div className="settings-section" style={{ marginBottom: '20px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AppIcon icon="twemoji:sparkles" /> Learning Preferences</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '4px', opacity: 0.9 }}>Learning Style</label>
                  <select
                    value={prefStyle}
                    onChange={(e) => setPrefStyle(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', background: 'rgba(15,23,42,0.75)', color: '#fff', border: '1px solid rgba(102,242,255,0.45)' }}
                  >
                    {LEARNING_STYLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '4px', opacity: 0.9 }}>Difficulty Level</label>
                  <select
                    value={prefDifficulty}
                    onChange={(e) => setPrefDifficulty(e.target.value)}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', background: 'rgba(15,23,42,0.75)', color: '#fff', border: '1px solid rgba(102,242,255,0.45)' }}
                  >
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

<<<<<<< Updated upstream
            <div className="settings-section" style={{ marginBottom: '25px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AppIcon icon="twemoji:bell" /> Mascot Alerts</h3>
=======
            <div className="settings-section" style={{ marginBottom: '22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}><AppIcon icon="twemoji:bell" /> Sound &amp; Alerts</h3>

>>>>>>> Stashed changes
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.1)', padding: '10px 15px', borderRadius: '10px' }}>
                <span style={{ fontWeight: 'bold' }}>Voice Guidance</span>
                <span
                  onClick={() => setSettingsDraft((p) => ({ ...p, voiceGuidanceEnabled: !p.voiceGuidanceEnabled }))}
                  style={{ fontSize: '24px', cursor: 'pointer' }}
                >
                  <AppIcon icon={settingsDraft.voiceGuidanceEnabled ? 'twemoji:check-mark-button' : 'twemoji:cross-mark'} />
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.1)', padding: '10px 15px', borderRadius: '10px' }}>
                <span style={{ fontWeight: 'bold' }}>Ambient Ocean Music</span>
                <span
                  onClick={() => setSettingsDraft((p) => ({ ...p, ambientMusicEnabled: !p.ambientMusicEnabled }))}
                  style={{ fontSize: '24px', cursor: 'pointer' }}
                >
                  <AppIcon icon={settingsDraft.ambientMusicEnabled ? 'twemoji:check-mark-button' : 'twemoji:cross-mark'} />
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.1)', padding: '10px 15px', borderRadius: '10px' }}>
                <span style={{ fontWeight: 'bold' }}>New Mission Reminders</span>
                <span
                  onClick={() => setSettingsDraft((p) => ({ ...p, missionRemindersEnabled: !p.missionRemindersEnabled }))}
                  style={{ fontSize: '24px', cursor: 'pointer' }}
                >
                  <AppIcon icon={settingsDraft.missionRemindersEnabled ? 'twemoji:check-mark-button' : 'twemoji:cross-mark'} />
                </span>
              </div>
            </div>

<<<<<<< Updated upstream
            <button 
              className="btn-primary" 
              style={{ width: '100%' }} 
              onClick={async () => {
                await saveStudentLearningPreference(user, {
                  learningStyle: prefStyle,
                  difficultyLevel: prefDifficulty
                });
                updateUser({
                  missionRemindersEnabled: alerts.missions,
                  learningStyle: prefStyle,
                  difficultyLevel: prefDifficulty
                });
                setSettingsOpen(false);
              }}
=======
            <button
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={savingSettings}
              onClick={handleSaveSettings}
>>>>>>> Stashed changes
            >
              {savingSettings ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}

      {profileModalOpen && (
        <Profile onClose={() => setProfileModalOpen(false)} />
      )}
    </>
  );
};

export default TopNavigation;
