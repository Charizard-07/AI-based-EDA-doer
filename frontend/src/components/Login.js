import React, { useState } from 'react';
import { useAuth } from '../AuthContext';

function Login({ onSuccess }) {
  const [tab, setTab] = useState('signin');
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const endpoint = tab === 'signin' ? '/login' : '/register';
      const body = tab === 'signin'
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, first_name: form.first_name, last_name: form.last_name };

      const res = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Something went wrong');

      login(data.access_token, data.first_name);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#080c14',
      position: 'relative',
      overflow: 'hidden',
    },
    bgCanvas: {
      position: 'absolute', inset: 0,
      background: 'radial-gradient(ellipse at 20% 50%, rgba(251,191,36,0.04) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(251,191,36,0.03) 0%, transparent 50%)',
      pointerEvents: 'none',
    },
    card: {
      display: 'flex',
      width: '900px',
      maxWidth: '95vw',
      minHeight: '580px',
      background: '#0f1520',
      borderRadius: '20px',
      border: '1px solid #1e2a3a',
      overflow: 'hidden',
      position: 'relative',
      zIndex: 1,
    },
    left: {
      flex: 1,
      padding: '48px 40px',
      background: '#0b1119',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      borderRight: '1px solid #1e2a3a',
    },
    logo: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: '48px',
    },
    logoIcon: {
      width: '36px', height: '36px',
      background: '#f59e0b',
      borderRadius: '8px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '18px',
    },
    logoText: {
      fontSize: '1.2rem', fontWeight: '700', color: '#fff',
    },
    tag: {
      display: 'flex', alignItems: 'center', gap: '8px',
      marginBottom: '20px',
    },
    tagDot: {
      width: '8px', height: '8px',
      borderRadius: '50%', background: '#f59e0b',
    },
    tagText: {
      fontSize: '0.7rem', fontWeight: '700',
      color: '#f59e0b', letterSpacing: '2px',
    },
    headline: {
      fontSize: '2.4rem', fontWeight: '800',
      color: '#fff', lineHeight: 1.15,
      marginBottom: '20px',
    },
    highlight: { color: '#f59e0b' },
    desc: {
      fontSize: '0.88rem', color: '#6b7a8d',
      lineHeight: 1.7, marginBottom: '32px',
    },
    chips: {
      display: 'flex', flexWrap: 'wrap', gap: '8px',
    },
    chip: {
      padding: '6px 14px',
      border: '1px solid #1e2a3a',
      borderRadius: '20px',
      fontSize: '0.75rem', color: '#8899aa',
    },
    right: {
      flex: 1, padding: '48px 40px',
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center',
    },
    title: {
      fontSize: '1.8rem', fontWeight: '800',
      color: '#fff', marginBottom: '6px',
    },
    subtitle: {
      fontSize: '0.85rem', color: '#6b7a8d',
      marginBottom: '28px',
    },
    link: { color: '#f59e0b', cursor: 'pointer', fontWeight: '600' },
    tabs: {
      display: 'flex', gap: '0',
      marginBottom: '24px',
      background: '#0b1119',
      borderRadius: '10px',
      padding: '4px',
    },
    tab: (active) => ({
      flex: 1, padding: '8px',
      border: 'none', borderRadius: '8px',
      fontSize: '0.88rem', fontWeight: '600',
      cursor: 'pointer',
      background: active ? '#f59e0b' : 'transparent',
      color: active ? '#000' : '#6b7a8d',
      transition: 'all 0.2s',
    }),
    row: {
      display: 'flex', gap: '12px', marginBottom: '14px',
    },
    inputWrap: {
      position: 'relative', flex: 1,
      marginBottom: '14px',
    },
    input: {
      width: '100%', padding: '13px 16px',
      background: '#0b1119',
      border: '1px solid #1e2a3a',
      borderRadius: '10px',
      color: '#fff', fontSize: '0.9rem',
      outline: 'none', boxSizing: 'border-box',
    },
    eyeBtn: {
      position: 'absolute', right: '14px',
      top: '50%', transform: 'translateY(-50%)',
      background: 'none', border: 'none',
      color: '#6b7a8d', cursor: 'pointer',
      fontSize: '16px',
    },
    row2: {
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', marginBottom: '20px',
    },
    rememberLabel: {
      display: 'flex', alignItems: 'center',
      gap: '8px', fontSize: '0.83rem', color: '#6b7a8d',
      cursor: 'pointer',
    },
    forgotLink: {
      fontSize: '0.83rem', color: '#f59e0b',
      cursor: 'pointer', fontWeight: '600',
    },
    submitBtn: {
      width: '100%', padding: '14px',
      background: '#f59e0b',
      border: 'none', borderRadius: '10px',
      color: '#000', fontSize: '1rem',
      fontWeight: '700', cursor: 'pointer',
      marginBottom: '16px',
      transition: 'opacity 0.2s',
    },
    divider: {
      display: 'flex', alignItems: 'center',
      gap: '12px', marginBottom: '16px',
      color: '#2a3a4a', fontSize: '0.8rem',
    },
    divLine: { flex: 1, height: '1px', background: '#1e2a3a' },
    socialRow: { display: 'flex', gap: '12px' },
    socialBtn: {
      flex: 1, padding: '11px',
      background: '#0b1119',
      border: '1px solid #1e2a3a',
      borderRadius: '10px',
      color: '#ccc', fontSize: '0.88rem',
      fontWeight: '600', cursor: 'not-allowed',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', gap: '8px',
      opacity: 0.5,
    },
    error: {
      background: '#2a1515', border: '1px solid #ff4444',
      borderRadius: '8px', padding: '10px 14px',
      color: '#ff6b6b', fontSize: '0.83rem',
      marginBottom: '14px',
    }
  };

  return (
    <div style={s.page}>
      <div style={s.bgCanvas} />
      <div style={s.card}>
        {/* Left panel */}
        <div style={s.left}>
          <div>
            <div style={s.logo}>
              <div style={s.logoIcon}>⚡</div>
              <span style={s.logoText}>AutoEDA Studio</span>
            </div>
            <div style={s.tag}>
              <div style={s.tagDot} />
              <span style={s.tagText}>DATA INTELLIGENCE</span>
            </div>
            <div style={s.headline}>
              Raw data in.<br />
              <span style={s.highlight}>Clarity</span><br />
              out.
            </div>
            <p style={s.desc}>
              Upload any messy dataset — missing values, outliers, inconsistencies.
              AutoEDA handles cleanup and surfaces patterns automatically.
            </p>
            <div style={s.chips}>
              {['Missing Values', 'Outlier Detection', 'Auto Encoding', 'Smart Scaling', 'Feature Profiling'].map(c => (
                <span key={c} style={s.chip}>{c}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div style={s.right}>
          <div style={s.title}>
            {tab === 'signin' ? 'Welcome back' : 'Create account'}
          </div>
          <div style={s.subtitle}>
            {tab === 'signin'
              ? <span>Don't have an account? <span style={s.link} onClick={() => { setTab('signup'); setError(''); }}>Sign up</span></span>
              : <span>Already have an account? <span style={s.link} onClick={() => { setTab('signin'); setError(''); }}>Sign in</span></span>
            }
          </div>

          <div style={s.tabs}>
            <button style={s.tab(tab === 'signin')} onClick={() => { setTab('signin'); setError(''); }}>Sign in</button>
            <button style={s.tab(tab === 'signup')} onClick={() => { setTab('signup'); setError(''); }}>Sign up</button>
          </div>

          {error && <div style={s.error}>⚠️ {error}</div>}

          {/* Hidden fake fields to trick browser autofill */}
          <input type="text" style={{ display: 'none' }} />
          <input type="password" style={{ display: 'none' }} />

          {tab === 'signup' && (
            <div style={s.row}>
              <div style={{ ...s.inputWrap, marginBottom: 0 }}>
                <input
                  style={s.input}
                  placeholder="First name"
                  name="first_name"
                  autoComplete="off"
                  value={form.first_name}
                  onChange={handleChange}
                />
              </div>
              <div style={{ ...s.inputWrap, marginBottom: 0 }}>
                <input
                  style={s.input}
                  placeholder="Last name"
                  name="last_name"
                  autoComplete="off"
                  value={form.last_name}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          <div style={s.inputWrap}>
            <input
              style={s.input}
              placeholder="Email"
              name="email"
              type="email"
              autoComplete="off"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div style={s.inputWrap}>
            <input
              style={s.input}
              placeholder="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              readOnly
              onFocus={e => e.target.removeAttribute('readonly')}
              value={form.password}
              onChange={handleChange}
            />
            <button style={s.eyeBtn} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>

          <div style={s.row2}>
            <label style={s.rememberLabel}>
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
              Remember me
            </label>
            <span style={s.forgotLink}>Forgot password?</span>
          </div>

          <button
            style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? '⏳ Please wait...' : tab === 'signin' ? 'Sign in' : 'Create account'}
          </button>

          <div style={s.divider}>
            <div style={s.divLine} />
            or continue with
            <div style={s.divLine} />
          </div>

          <div style={s.socialRow}>
            <button style={s.socialBtn} title="Coming soon" disabled>
              <span>G</span> Google
            </button>
            <button style={s.socialBtn} title="Coming soon" disabled>
              <span>⌥</span> GitHub
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;