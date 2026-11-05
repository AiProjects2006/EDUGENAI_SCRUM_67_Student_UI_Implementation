import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOceanAudio } from '../../../context/AudioContext';
import OceanBackground from '../../../components/layout/OceanBackground/OceanBackground';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import './LandingPage.css';

const CREATOR_PORTAL_URL = import.meta.env.VITE_CREATOR_PORTAL_URL || 'http://localhost:5175';
const ADMIN_PORTAL_URL = import.meta.env.VITE_ADMIN_PORTAL_URL || 'http://localhost:5174';

const LandingPage = () => {
  const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);
  const navigate = useNavigate();
  const { isVoiceEnabled, isBgmPlaying, triggerMascotVoice, toggleVoiceSystem, toggleBgmSystem } = useOceanAudio();

  React.useEffect(() => {
    triggerMascotVoice("Hi! I'm Bubbles! Welcome to our magical ocean adventure!");
  }, [triggerMascotVoice]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Background Ocean Decor */}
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
                    <p className="landing-desc">Ditch the boring dashboards! Dive into a magical underwater adventure game where solving quizzes unlocks coral treasures, builds your ocean empire, and helps you master school like a gaming legend.</p>
                    
                    <div className="hero-btn-group">
                      <button className="btn btn-primary btn-large btn-bounce" onClick={() => navigate('/registration')}>
                        Get Started <i className="fa-solid fa-arrow-right"></i>
                      </button>
                      <button className="btn btn-secondary btn-large" onClick={() => navigate('/login')}>
                        Login
                      </button>
                      <button className="btn btn-portal-select btn-large" onClick={() => setIsPortalModalOpen(true)}>
                        <i className="fa-solid fa-layer-group"></i> Choose Role
                      </button>
                    </div>

                    <div className="landing-sub-links">
                      <button className="text-btn" onClick={() => scrollToSection('magical-superpowers')}>Superpowers</button> • 
                      <button className="text-btn" onClick={() => scrollToSection('how-it-works')}>How it Works</button> • 
                      <button className="text-btn" onClick={() => scrollToSection('engineered-ages')}>For Students</button>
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

                {/* Stats Counters */}
                <div id="magical-powers" className="highlight-split-section">
                  <div className="landing-features-grid1">
                    <div className="feature-item-card" onClick={() => triggerMascotVoice("10k+. Students")} style={{cursor: 'pointer'}}>
                      <h3>10k+</h3>
                      <p>Students</p>
                    </div>
                    <div className="feature-item-card" onClick={() => triggerMascotVoice("500+. Resources")} style={{cursor: 'pointer'}}>
                      <h3>500+</h3>
                      <p>Resources</p>
                    </div>
                    <div className="feature-item-card" onClick={() => triggerMascotVoice("100k+. Activities")} style={{cursor: 'pointer'}}>
                      <h3>100k+</h3>
                      <p>Activities</p>
                    </div>
                  </div>
                </div>

                {/* Magical Superpowers Section */}
                <div id="magical-superpowers" className="highlight-split-section">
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
                    <div className="feature-item-card" onClick={() => triggerMascotVoice("Gamified Quizzes. Earn XP, Coins, Stars, and unlock level maps as you learn.")} style={{cursor: 'pointer'}}>
                      <div className="feat-icon" ><i className="fa-solid fa-gamepad"></i></div>
                      <h3>Gamified Quizzes</h3>
                      <p>Earn XP, Coins, Stars, and unlock level maps as you learn.</p>
                    </div>
                    <div className="feature-item-card" onClick={() => triggerMascotVoice("Voice-Guided. Bubbles reads notes, checks inputs, and talks you through answers.")} style={{cursor: 'pointer'}}>
                      <div className="feat-icon" ><i className="fa-solid fa-microphone-lines"></i></div>
                      <h3>Voice-Guided</h3>
                      <p>Bubbles reads notes, checks inputs, and talks you through answers.</p>
                    </div>
                  </div>
                </div>

                {/* How It Works Section */}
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

                {/* Engineered For All Ages */}
                <div id="engineered-ages" className="highlight-split-section">
                  <h2 className="section-title text-center">Engineered for All Ages</h2>
                  <div className="split-cards-container" style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                    <div className="feature-item-card primary-split split-card" onClick={() => triggerMascotVoice("For Primary Students . Fun learning games , Voice support ,  Rewards & Badges , Animated lessons ")} style={{cursor: 'pointer', maxWidth: '500px', width: '100%'}}>
                      <div className="split-badge">Grades 3 - 5</div>

                      <h2>For Primary Students</h2>
                      <ul className="split-list" style={{ listStyle: 'none', padding: 0, textAlign: 'left', margin: '1rem 0' }}>
                        <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:video-game" /> Fun learning games</strong> </li>
                        <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:speaker-high-volume" /> Voice support</strong> </li>
                        <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:wrapped-gift" /> Rewards & Badges</strong> </li>
                        <li style={{ marginBottom: '10px' }}><i className="fa-solid fa-circle-check"></i> <strong><AppIcon icon="twemoji:tropical-fish" /> Animated lessons</strong> </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Testimonials */}
                <div id="trusted-explorers" className="highlight-split-section">
                  <h2 className="section-title text-center">Trusted by Sea Explorers</h2>
                  <div className="split-cards-container">
                    <div className="testimonials-slider">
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
                      <div className="testimonial-card">
                        <p className="quote">"EduGenAI makes science feel like an underwater video game. Every quiz level completed gives me real confidence for school exams!"</p>
                        <div className="author">
                          <img src="https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah" alt="Sarah" className="author-img" />
                          <div>
                            <h5>Sarah M.</h5>
                            <span>Grade 5 Explorer</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <footer className="landing-footer">
                  <div className="footer-links">
                    <button className="text-btn" onClick={() => setIsPortalModalOpen(true)}>Choose Portal</button>
                    <a href={`${CREATOR_PORTAL_URL}/login`}>Creator Studio</a>
                    <a href={`${ADMIN_PORTAL_URL}/login`}>Admin Console</a>
                    <a href="#">Support Base</a>
                  </div>
                  <p>© 2026 AI-Powered School Student Learning Aid. Crafting magical learning moments under the sea.</p>
                </footer>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* CHOOSE ROLE MODAL DIALOG */}
      {isPortalModalOpen && (
        <div className="portal-modal-backdrop" onClick={() => setIsPortalModalOpen(false)}>
          <div className="portal-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="portal-modal-close"
              onClick={() => setIsPortalModalOpen(false)}
              aria-label="Close Modal"
            >
              ✕
            </button>

            <h2 style={{ color: 'white', marginBottom: '8px', fontSize: '1.6rem' }}>
              Select Your EduGenAI Portal
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Choose whether you are signing in as a Student, Content Creator, or Platform Administrator:
            </p>

            <div className="portal-cards-grid">
              <div className="portal-role-card card-student">
                <div>
                  <div className="portal-card-top">
                    <div className="portal-card-icon"><i className="fa-solid fa-graduation-cap"></i></div>
                    <span className="portal-role-tag">Student</span>
                  </div>
                  <h3>Student</h3>
                  <p className="portal-role-desc">Take gamified quizzes and learn with Bubbles.</p>
                </div>
                <div className="portal-card-buttons">
                  <button
                    type="button"
                    className="btn-portal-action btn-student-primary"
                    onClick={() => { setIsPortalModalOpen(false); navigate('/login'); }}
                  >
                    Student Login
                  </button>
                  <button
                    type="button"
                    className="btn-portal-action btn-student-secondary"
                    onClick={() => { setIsPortalModalOpen(false); navigate('/registration'); }}
                  >
                    Student Sign Up
                  </button>
                </div>
              </div>

              <div className="portal-role-card card-creator">
                <div>
                  <div className="portal-card-top">
                    <div className="portal-card-icon"><i className="fa-solid fa-palette"></i></div>
                    <span className="portal-role-tag">Creator</span>
                  </div>
                  <h3>Content Creator</h3>
                  <p className="portal-role-desc">Design lessons, generate AI activities & track courses.</p>
                </div>
                <div className="portal-card-buttons">
                  <a
                    href={`${CREATOR_PORTAL_URL}/login`}
                    className="btn-portal-action btn-creator-primary-act"
                  >
                    Creator Login
                  </a>
                  <a
                    href={`${CREATOR_PORTAL_URL}/register`}
                    className="btn-portal-action btn-creator-secondary-act"
                  >
                    Creator Sign Up
                  </a>
                </div>
              </div>

              <div className="portal-role-card card-admin">
                <div>
                  <div className="portal-card-top">
                    <div className="portal-card-icon"><i className="fa-solid fa-shield-halved"></i></div>
                    <span className="portal-role-tag">Admin</span>
                  </div>
                  <h3>Administrator</h3>
                  <p className="portal-role-desc">Manage platform users, courses, and security.</p>
                </div>
                <div className="portal-card-buttons">
                  <a
                    href={`${ADMIN_PORTAL_URL}/login`}
                    className="btn-portal-action btn-admin-action"
                  >
                    Admin Console
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LandingPage;
