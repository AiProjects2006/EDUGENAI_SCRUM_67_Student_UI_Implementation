import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import OceanBackground from '../../../components/layout/OceanBackground/OceanBackground';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './LandingPage.css';

const STUDENT_PORTAL_URL =
  import.meta.env.VITE_STUDENT_UI_URL ||
  import.meta.env.VITE_STUDENT_PORTAL_URL ||
  'http://localhost:5175';
const ADMIN_PORTAL_URL =
  import.meta.env.VITE_ADMIN_UI_URL ||
  import.meta.env.VITE_ADMIN_PORTAL_URL ||
  'http://localhost:5173';
const CREATOR_PORTAL_URL =
  import.meta.env.VITE_CREATOR_UI_URL ||
  import.meta.env.VITE_CREATOR_PORTAL_URL ||
  'http://localhost:5174';

const LandingPage = () => {
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const navigate = useNavigate();
  const { isVoiceEnabled, isBgmPlaying, triggerMascotVoice, toggleVoiceSystem, toggleBgmSystem } = useOceanAudio();

  React.useEffect(() => {
    triggerMascotVoice("Hi! I'm Bubbles! Welcome to our magical ocean adventure!");
  }, [triggerMascotVoice]);

  React.useEffect(() => {
    if (!roleModalOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setRoleModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [roleModalOpen]);

  // Auto-advance horizontal carousels on mobile every 3.5 seconds
  React.useEffect(() => {
    const carousels = Array.from(
      document.querySelectorAll('#page-landing .landing-features-grid, #trusted-explorers .split-cards-container')
    );
    if (carousels.length === 0) return undefined;

    const paused = new WeakSet();
    const onTouchStart = (e) => paused.add(e.currentTarget);
    const onTouchEnd = (e) => {
      const target = e.currentTarget;
      setTimeout(() => paused.delete(target), 2000);
    };

    carousels.forEach((el) => {
      el.addEventListener('touchstart', onTouchStart, { passive: true });
      el.addEventListener('touchend', onTouchEnd, { passive: true });
    });

    const intervalId = setInterval(() => {
      carousels.forEach((el) => {
        if (paused.has(el) || el.scrollWidth <= el.clientWidth + 4) return;
        const firstCard = el.firstElementChild;
        const step = firstCard ? firstCard.getBoundingClientRect().width + 12 : el.clientWidth * 0.8;
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          el.scrollBy({ left: step, behavior: 'smooth' });
        }
      });
    }, 3500);

    return () => {
      clearInterval(intervalId);
      carousels.forEach((el) => {
        el.removeEventListener('touchstart', onTouchStart);
        el.removeEventListener('touchend', onTouchEnd);
      });
    };
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Background Ocean Decor (specific to Landing Page, since OceanLayout is not wrapping this) */}
      <OceanBackground />
      <div className="ocean-background">
        <div className="light-ray-1"></div>
        <div className="light-ray-2"></div>
        <div className="bubble-container" id="background-bubbles">
          {[...Array(25)].map((_, i) => (
            <div 
              key={i} 
              className="bubble" 
              style={{
                width: `${Math.random() * 30 + 10}px`,
                height: `${Math.random() * 30 + 10}px`,
                left: `${Math.random() * 100}%`,
                animationDuration: `${Math.random() * 10 + 8}s`,
                animationDelay: `${Math.random() * 5}s`
              }}
            ></div>
          ))}
        </div>
        <div className="floating-items-container">
          <div className="float-item letter-a">A</div>
          <div className="float-item letter-b">B</div>
          <div className="float-item number-1">1</div>
          <div className="float-item number-2">2</div>
          <div className="float-item book-icon"><i className="fa-solid fa-book-open"></i></div>
          <div className="float-item atom-icon"><i className="fa-solid fa-atom"></i></div>
          <div className="float-item fish-1"><i className="fa-solid fa-fish"></i></div>
          <div className="float-item fish-2"><i className="fa-solid fa-fish-fins"></i></div>
        </div>
      </div>

      {/* Global Sound Control Indicator */}
      <div className="global-audio-controller">
        <button 
          id="btn-global-voice" 
          className={`audio-btn ${!isVoiceEnabled ? 'muted' : ''}`} 
          title="Toggle Bubbles Voice Guidance"
          onClick={toggleVoiceSystem}
        >
          {isVoiceEnabled ? <AppIcon icon="twemoji:speaker-high-volume" /> : <AppIcon icon="twemoji:muted-speaker" />}
        </button>
        <button 
          id="btn-global-bgm" 
          className={`audio-btn ${!isBgmPlaying ? 'muted' : ''}`} 
          title="Toggle Magical Ambient BGM"
          onClick={toggleBgmSystem}
        >
          {isBgmPlaying ? <AppIcon icon="twemoji:musical-note" /> : <AppIcon icon="twemoji:bell-with-slash" />}
        </button>
      </div>

      <div className="app-shell full-width" id="app-shell">
        <main className="main-content" id="main-content">
          <section id="page-landing" className="app-view active-view">
            <div className="landing-hero-container">
             <div>
              <div className="landing-hero-main">
                <div className="hero-left">
                  <div className="badge-premium"><i className="fa-solid fa-crown"></i> Play to Learn!</div>
                  <h1 className="landing-title">AI-Powered School<br/><span className="highlight-text">Student Learning Aid</span></h1>
                  <p className="landing-desc">Ditch the boring dashboards! Dive into a magical underwater adventure game where solving quizzes unlocks ocean stage batches, builds your learning path, and helps you master school like a gaming legend.</p>
                  
                  <div className="hero-btn-group">
                    <button className="btn btn-primary btn-large btn-bounce" onClick={() => navigate('/registration')}>Get Started <i className="fa-solid fa-arrow-right"></i></button>
                    <button className="btn btn-secondary btn-large" onClick={() => navigate('/login')}>Login</button>
                    <button
                      type="button"
                      className="btn btn-role-trigger btn-large"
                      onClick={() => setRoleModalOpen(true)}
                      aria-haspopup="dialog"
                      aria-expanded={roleModalOpen}
                    >
                      Choose Role <i className="fa-solid fa-users"></i>
                    </button>
                  </div>
                  <div className="landing-sub-links">
                    <button className="text-btn" onClick={() => scrollToSection('about-platform')}>About Adventure</button> • 
                    <button className="text-btn" onClick={() => scrollToSection('how-it-works')}>How it Works</button> • 
                    <button className="text-btn" onClick={() => scrollToSection('landing-faqs')}>Contact & FAQ</button>
                  </div>
                </div>
                
                <div className="hero-right">
                  <div className="floating-mascot-showcase">
                    <div className="mascot-glowing-backdrop"></div>
                    <div className="showcase-octopus-container">
                      <div className="mascot-octopus floating" style={{ width: '250px', height: '250px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <img src="/octopus.png" alt="Bubbles Mascot" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>
                    </div>
                    <div className="hero-bubble-chat">
                      <p>"Hi, explorer! I'm <strong>Bubbles</strong>, your baby octopus AI buddy. Let's start our underwater learning quest!"</p>
                      <button className="bubbles-voice-btn" onClick={() => triggerMascotVoice("Hi, explorer! I am Bubbles, your baby octopus AI buddy. Let us start our underwater learning quest!")}>
                        <i className="fa-solid fa-volume-high"></i> Listen
                      </button>
                    </div>
                  </div>
                </div>

              </div>
              <div id="magical-powers" className="highlight-split-section">
                {/*<h2 className="section-title text-center">🐚 Magical Superpowers</h2>*/}
                <div className="landing-features-grid1">
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("10k+. Students")} style={{cursor: 'pointer'}}>
                    {/*<div className="feat-icon" ><i className="fa-solid fa-wand-magic-sparkles"></i></div>*/}
                    <h3>10k+</h3>
                    <p>Students</p>
                  </div>
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("500+. Resources")} style={{cursor: 'pointer'}}>
                    {/*<div className="feat-icon" ><i className="fa-solid fa-lightbulb"></i></div>*/}
                    <h3>500+</h3>
                    <p>Resources</p>
                  </div>
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("100k+. Activities")} style={{cursor: 'pointer'}}>
                    {/*<div className="feat-icon" ><i className="fa-solid fa-gamepad"></i></div>*/}
                    <h3>100k+</h3>
                    <p>Activities</p>
                  </div>
                  {/*<div className="feature-item-card" onClick={() => triggerMascotVoice("Voice-Guided. Bubbles reads notes, checks inputs, and talks you through answers.")} style={{cursor: 'pointer'}}>*/}
                  {/*  <div className="feat-icon" ><i className="fa-solid fa-microphone-lines"></i></div>*/}
                  {/*  <h3>Voice-Guided</h3>*/}
                  {/*  <p>Bubbles reads notes, checks inputs, and talks you through answers.</p>*/}
                  {/*</div>*/}
                </div>
              </div>
              <div id="magical-powers" className="highlight-split-section">
              <h2 className="section-title text-center"><AppIcon icon="twemoji:spiral-shell" /> Magical Superpowers</h2>
              <div className="landing-features-grid">
                <div className="feature-item-card" onClick={() => triggerMascotVoice("AI Activities. Custom generated lessons tailored dynamically to your needs.")} style={{cursor: 'pointer'}}>
                  <div className="feat-icon" ><i className="fa-solid fa-wand-magic-sparkles"></i></div>
                  <h3>AI Activities</h3>
                  <p>Custom generated lessons tailored dynamically to your needs.</p>
                </div>
                <div className="feature-item-card" onClick={() => triggerMascotVoice("Smart Suggest. Recommends topics automatically based on your mistakes.")} style={{cursor: 'pointer'}}>
                  <div className="feat-icon" ><i className="fa-solid fa-lightbulb"></i></div>
                  <h3>Smart Suggest</h3>
                  <p>Recommends topics automatically based on your mistakes.</p>
                </div>
                <div className="feature-item-card" onClick={() => triggerMascotVoice("Gamified Activity Maps. Complete 5-stage ocean maps and unlock explorer batches as you learn.")} style={{cursor: 'pointer'}}>
                  <div className="feat-icon" ><i className="fa-solid fa-gamepad"></i></div>
                  <h3>Gamified Activity Maps</h3>
                  <p>Clear 5-stage ocean maps and unlock explorer batches as you learn.</p>
                </div>
                <div className="feature-item-card" onClick={() => triggerMascotVoice("Voice-Guided. Bubbles reads notes, checks inputs, and talks you through answers.")} style={{cursor: 'pointer'}}>
                  <div className="feat-icon" ><i className="fa-solid fa-microphone-lines"></i></div>
                  <h3>Voice-Guided</h3>
                  <p>Bubbles reads notes, checks inputs, and talks you through answers.</p>
                </div>
              </div>
            </div>
           </div>
              <div id="how-it-works" className="highlight-split-section">
                <h2 className="section-title text-center">How It Works</h2>
                <div className="landing-features-grid">
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("1st . AI Generates. AI engine analyzes and builds diverse activity types instantly.")} style={{cursor: 'pointer', borderRadius: '30px'}}>
                    <div className="feat-icon" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--blue-grad)', color: 'var(--ocean-dark)', fontSize: '2rem', fontWeight: 'bold', margin: '0 auto 15px auto' }}>1</div>
                    <h3>AI Generates</h3>
                    <p>AI engine analyzes and builds diverse activity types instantly.</p>
                  </div>
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("2nd . Engage with quizzes,flashcards, and short answers in a focus mode.")} style={{cursor: 'pointer', borderRadius: '30px'}}>
                    <div className="feat-icon" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--blue-grad)', color: 'var(--ocean-dark)', fontSize: '2rem', fontWeight: 'bold', margin: '0 auto 15px auto' }}>2</div>
                    <h3>Student Practice</h3>
                    <p>Engage with quizzes,flashcards, and short answers in a focus mode.</p>
                  </div>
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("3rd . Evaluation. Get instant grading and detailed feedback on every response.")} style={{cursor: 'pointer', borderRadius: '30px'}}>
                    <div className="feat-icon" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--blue-grad)', color: 'var(--ocean-dark)', fontSize: '2rem', fontWeight: 'bold', margin: '0 auto 15px auto' }}>3</div>
                    <h3>Evaluation</h3>
                    <p>Get instant grading and detailed feedback on every response.</p>
                  </div>
                  <div className="feature-item-card" onClick={() => triggerMascotVoice("4th . Personalized Path. Receive custom recommendations based on your performance data.")} style={{cursor: 'pointer', borderRadius: '30px'}}>
                    <div className="feat-icon" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--blue-grad)', color: 'var(--ocean-dark)', fontSize: '2rem', fontWeight: 'bold', margin: '0 auto 15px auto' }}>4</div>
                    <h3>Personalized Path</h3>
                   <p>Receive custom recommendations based on your performance data.</p>
                  </div>
                </div>
              </div>

              <div id="engineered-ages" className="highlight-split-section">
                <h2 className="section-title text-center">Engineered for All Ages</h2>
                <div className="split-cards-container" style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                  <div className="feature-item-card primary-split split-card" onClick={() => triggerMascotVoice("For Primary Students . Fun learning games , Voice support , Activity Map Batches , Animated lessons ")} style={{cursor: 'pointer', maxWidth: '500px', width: '100%'}}>
                    <div className="split-badge">Grades 3 - 5</div>

                    <h2>For Primary Students</h2>
                    <ul className="split-list" style={{ listStyle: 'none', padding: 0, textAlign: 'left', margin: '1rem 0' }}>
                      <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:video-game" /> Fun learning games</strong> </li>
                      <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:speaker-high-volume" /> Voice support</strong> </li>
                      <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:trophy" /> Activity Map Batches</strong> </li>
                      <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:tropical-fish" /> Animated lessons</strong> </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div id="trusted-explorers" className="highlight-split-section">
                <h2 className="section-title text-center">Trusted by Sea Explorers</h2>
                {/*<div className="text-center">Hear what parents and teachers say about Bubbles the learning buddy</div>*/}
                <div className="split-cards-container">

                  <div className="testimonials-slider">
                    {/*<h3>What Explorers Say</h3>*/}
                    <div className="testimonial-card">
                      <p className="quote">"I used to hate doing math homework, but on OceanAid, I just want to beat the Pearl Bridge levels. Bubbles is the cutest math teacher ever!"</p>
                      <div className="author">
                        <img src="https://api.dicebear.com/7.x/adventurer/svg?seed=Timmy" alt="Timmy" className="author-img" />
                        <div>
                          <h5>Timmy R.</h5>
                          <span>Grade 4 Explorer</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="testimonials-slider">
                    {/*<h3>What Explorers Say</h3>*/}
                    <div className="testimonial-card">
                      <p className="quote">"I used to hate doing math homework, but on OceanAid, I just want to beat the Pearl Bridge levels. Bubbles is the cutest math teacher ever!"</p>
                      <div className="author">
                        <img src="https://api.dicebear.com/7.x/adventurer/svg?seed=Timmy" alt="Timmy" className="author-img" />
                        <div>
                          <h5>Timmy R.</h5>
                          <span>Grade 4 Explorer</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              <footer className="landing-footer">
                <div className="footer-links">
                  <a href="#">Terms of Adventure</a>
                  <a href="#">Privacy Policy</a>
                  <a href="#">Support Base</a>
                  <a href="#">Join the Crew</a>
                </div>
                <p>© 2026 AI-Powered School Student Learning Aid. Crafting magical learning moments under the sea.</p>
              </footer>
            </div>
          </section>
        </main>
      </div>

      {roleModalOpen && (
        <div
          className="role-modal-backdrop"
          onClick={() => setRoleModalOpen(false)}
          role="presentation"
        >
          <div
            className="role-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-modal-heading"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="role-modal-close"
              aria-label="Close role selection"
              onClick={() => setRoleModalOpen(false)}
            >
              ×
            </button>

            <div className="role-modal-header">
              <span className="role-modal-eyebrow">
                <AppIcon icon="twemoji:compass" /> CHOOSE YOUR PORTAL
              </span>
              <h2 id="role-modal-heading">Who is exploring today?</h2>
              <p>Select a role card to continue to your EduGenAI workspace.</p>
            </div>

            <div className="role-popup-cards">
              <button
                type="button"
                className="role-popup-card role-popup-student"
                onClick={() => {
                  setRoleModalOpen(false);
                  if (window.location.origin === STUDENT_PORTAL_URL.replace(/\/$/, '')) {
                    navigate('/registration');
                  } else {
                    window.location.href = `${STUDENT_PORTAL_URL}/registration`;
                  }
                }}
              >
                <span className="role-popup-icon" aria-hidden="true">
                  <i className="fa-solid fa-graduation-cap"></i>
                </span>
                <h3>Student</h3>
                <p>Explore courses, practice exercises, and unlock 5-stage ocean batches.</p>
                <span className="role-popup-cta">
                  Start Learning <i className="fa-solid fa-arrow-right"></i>
                </span>
              </button>

              <a
                className="role-popup-card role-popup-creator"
                href={`${CREATOR_PORTAL_URL}/login`}
              >
                <span className="role-popup-icon" aria-hidden="true">
                  <i className="fa-solid fa-pen-ruler"></i>
                </span>
                <h3>Content Creator</h3>
                <p>Design modules, lecture slides, and 5-stage Activity Map quests.</p>
                <span className="role-popup-cta">
                  Open Creator Studio <i className="fa-solid fa-arrow-up-right-from-square"></i>
                </span>
              </a>

              <a
                className="role-popup-card role-popup-admin"
                href={`${ADMIN_PORTAL_URL}/login`}
              >
                <span className="role-popup-icon" aria-hidden="true">
                  <i className="fa-solid fa-shield-halved"></i>
                </span>
                <h3>Administrator</h3>
                <p>Manage platform accounts, approvals, and system analytics.</p>
                <span className="role-popup-cta">
                  Open Admin Console <i className="fa-solid fa-arrow-up-right-from-square"></i>
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LandingPage;
