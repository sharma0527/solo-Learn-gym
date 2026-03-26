import { useState } from 'react';
import { useGame } from '../GameContext';
import { googleLogin } from '../firebase';

export default function LoginScreen() {
  const { login } = useGame();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  // ── Name-based login (Profile Auth) ──
  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      if (!name.trim()) throw new Error('Please enter a profile name.');
      await login(name.trim(), isSignUp);
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  // ── Google Sign-In ──
  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await googleLogin();
    } catch (err) {
      console.error('Google sign-in error:', err);
      if (err.code !== 'auth/popup-closed-by-user' && err.message !== 'User cancelled') {
        let msg = err.message || 'Google sign-in failed.';
        if (msg.includes('No credentials available')) {
          msg = 'GOOGLE CONFIG MISSING: Please ensure your SHA-1 is added to Firebase and the Web Client ID is set in firebase.js. Use Hunter Name login if you are offline.';
        }
        setError(msg);
      }
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      {/* Logo */}
      <div className="login-logo">
        <div className="login-logo-ring" />
        <div className="login-logo-inner">
          <span className="mi">flash_on</span>
        </div>
      </div>

      {/* Title */}
      <div className="login-title">SOLO LEARN</div>
      <div className="login-subtitle">ARISE AND CONQUER</div>

      {/* Mode Toggle */}
      <div style={{ display: 'flex', gap: 10, marginTop: 30, animation: 'fadeSlideUp 0.6s ease both' }}>
        <button 
          onClick={() => { setIsSignUp(false); setError(''); }}
          style={{
            background: !isSignUp ? 'rgba(0,212,255,0.2)' : 'transparent',
            border: `1px solid ${!isSignUp ? 'var(--neon-blue)' : 'rgba(100,116,139,0.3)'}`,
            color: !isSignUp ? 'var(--neon-blue)' : 'var(--text-muted)',
            padding: '8px 16px', borderRadius: 20, cursor: 'pointer', fontFamily: 'var(--font-heading)', letterSpacing: 1
          }}>
          LOGIN
        </button>
        <button 
          onClick={() => { setIsSignUp(true); setError(''); }}
          style={{
            background: isSignUp ? 'rgba(0,212,255,0.2)' : 'transparent',
            border: `1px solid ${isSignUp ? 'var(--neon-blue)' : 'rgba(100,116,139,0.3)'}`,
            color: isSignUp ? 'var(--neon-blue)' : 'var(--text-muted)',
            padding: '8px 16px', borderRadius: 20, cursor: 'pointer', fontFamily: 'var(--font-heading)', letterSpacing: 1
          }}>
          SIGN UP
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          width: '100%', maxWidth: 300, marginTop: 16,
          padding: '10px 14px', borderRadius: 10,
          background: 'rgba(255,50,50,0.1)',
          border: '1px solid rgba(255,50,50,0.3)',
          color: '#ff6b6b', fontSize: 12, letterSpacing: 0.5,
          textAlign: 'center',
          animation: 'fadeSlideUp 0.4s ease both',
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Name Input */}
      <div style={{ width: '100%', maxWidth: 300, marginTop: 20, animation: 'fadeSlideUp 0.8s ease 0.3s both' }}>
        <input
          type="text"
          placeholder={isSignUp ? "Create a Hunter Name..." : "Enter Hunter Name..."}
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          style={{
            width: '100%', padding: '12px 16px',
            background: 'rgba(17,24,39,0.75)',
            border: '1px solid rgba(0,212,255,0.2)',
            borderRadius: 12, color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)', fontSize: 15,
            outline: 'none', letterSpacing: 1,
          }}
        />
      </div>

      {/* Enter Button */}
      <button className="login-btn" onClick={handleLogin} disabled={loading}
        style={{ marginTop: 14, animation: 'fadeSlideUp 0.8s ease 0.4s both' }}>
        {loading ? (
          <><div className="login-spinner" /><span className="login-btn-text">CONNECTING...</span></>
        ) : (
          <><span className="mi" style={{ color: 'var(--neon-blue)', fontSize: 20 }}>{isSignUp ? 'person_add' : 'login'}</span><span className="login-btn-text">{isSignUp ? 'CREATE PROFILE' : 'ENTER THE SYSTEM'}</span></>
        )}
      </button>

      {/* Sign-Up Hint */}
      {!isSignUp && (
        <div 
          onClick={() => setIsSignUp(true)}
          style={{ 
            marginTop: 10, fontSize: 11, color: 'var(--neon-blue)', 
            cursor: 'pointer', opacity: 0.8, letterSpacing: 0.5,
            animation: 'fadeSlideUp 0.8s ease 0.4s both'
          }}>
          NEW HUNTER? SIGN UP TO CREATE PROFILE
        </div>
      )}

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', maxWidth: 300, margin: '14px 0', animation: 'fadeSlideUp 0.8s ease 0.5s both' }}>
        <div style={{ flex: 1, height: 1, background: 'rgba(100,116,139,0.3)' }} />
        <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1 }}>OR</span>
        <div style={{ flex: 1, height: 1, background: 'rgba(100,116,139,0.3)' }} />
      </div>

      {/* Google Sign-In */}
      <button className="login-btn" onClick={handleGoogleLogin} disabled={loading}
        style={{ marginTop: 0, animation: 'fadeSlideUp 0.8s ease 0.6s both' }}>
        <div className="g-icon">G</div>
        <span className="login-btn-text">SIGN IN WITH GOOGLE</span>
      </button>

      {/* Firebase Badge */}
      <div style={{
        marginTop: 20, display: 'flex', alignItems: 'center', gap: 6,
        animation: 'fadeSlideUp 0.8s ease 0.7s both',
      }}>
        <span className="mi" style={{ fontSize: 14, color: 'rgba(255,196,0,0.6)' }}>cloud</span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1 }}>POWERED BY FIREBASE</span>
      </div>

      {/* Footer */}
      <div className="login-footer">SYSTEM V2.0 — CLOUD SYNC</div>
    </div>
  );
}
