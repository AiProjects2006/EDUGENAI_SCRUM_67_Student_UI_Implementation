import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OceanBackground from '../../../components/layout/OceanBackground/OceanBackground';
import { AppIcon } from '../../../components/common/AppIcon/AppIcon';
import { useUser } from '../../../context/UserContext';
import { loginStudent } from '../../../services/AuthService';
import '../registration/Registration.css';

function getPortalUrls() {
  const isDocker = window.location.port === '3001' || window.location.port === '3002' || window.location.port === '3003';
  return {
    creator: isDocker ? 'http://localhost:3003/login' : 'http://localhost:5175/login',
    admin: isDocker ? 'http://localhost:3002/login' : 'http://localhost:5174/login'
  };
}

const Login = () => {
  const navigate = useNavigate();
  const { updateUser } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const portals = getPortalUrls();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (password.length < 4) return;
    setError('');
    setLoading(true);

    try {
      const result = await loginStudent({
        usernameOrEmail: email,
        password: password
      });

      if (result.user) {
        updateUser({
          fullName: result.user.fullName || result.user.username,
          email: result.user.email || email,
          role: 'STUDENT'
        });
      }

      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Unable to log in. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('student@edugenai.com');
    setPassword('Student@123');
    setError('');
  };

  const isRoleMismatch = error.includes('Content Creator') || error.includes('Administrator');

  return (
    <div className="registration-page">
      <OceanBackground />
      <div className="registration-card glass-panel">
        <h2>Welcome Back Explorer! <AppIcon icon="twemoji:water-wave" /></h2>
        
        {error && (
          <div style={{
            color: '#ef476f',
            marginBottom: '1rem',
            fontWeight: 'bold',
            background: 'rgba(239, 71, 111, 0.12)',
            border: '1px solid rgba(239, 71, 111, 0.3)',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '0.95rem',
            lineHeight: 1.4
          }}>
            <div>{error}</div>
            {isRoleMismatch && (
              <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {error.includes('Content Creator') && (
                  <a
                    href={portals.creator}
                    style={{
                      background: '#8B3EE0',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}
                  >
                    Go to Content Creator Login →
                  </a>
                )}
                {error.includes('Administrator') && (
                  <a
                    href={portals.admin}
                    style={{
                      background: '#1b1030',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}
                  >
                    Go to Admin Login →
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email or Username</label>
            <input 
              type="text" 
              placeholder="e.g. student@edugenai.com or student" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter your secret password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="4"
                required 
                style={{ width: '100%', paddingRight: '40px', borderColor: password && password.length < 4 ? '#ef476f' : '' }}
              />
              <span 
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', fontSize: '1.2rem', userSelect: 'none' }}
                title={showPassword ? "Hide Password" : "Show Password"}
              >
                {showPassword ? <AppIcon icon="twemoji:eye" /> : <AppIcon icon="twemoji:see-no-evil-monkey" />}
              </span>
            </div>
            {password && password.length < 4 && (
              <span style={{ color: '#ef476f', fontSize: '0.85rem', marginTop: '4px', display: 'block', fontWeight: 'bold' }}>
                Password must be at least 4 characters.
              </span>
            )}
            <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
              <span 
                onClick={() => navigate('/forgot-password')} 
                style={{ color: 'var(--golden-yellow)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}
              >
                Forgot Password?
              </span>
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={loading || (password && password.length < 4)}>
            {loading ? 'Diving In with Keycloak...' : 'Log In'}
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div style={{
          marginTop: '1.2rem',
          padding: '10px 14px',
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '10px',
          fontSize: '0.85rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>Demo Student: <strong>student</strong> / <strong>Student@123</strong></span>
          <button
            type="button"
            onClick={handleFillDemo}
            style={{
              background: 'rgba(255, 220, 93, 0.2)',
              border: '1px solid var(--golden-yellow)',
              color: 'var(--golden-yellow)',
              borderRadius: '6px',
              padding: '3px 8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.8rem'
            }}
          >
            Auto Fill
          </button>
        </div>

        <p className="login-link">
          New here? <span onClick={() => navigate('/registration')}>Register now</span>
        </p>
      </div>
    </div>
  );
};

export default Login;
