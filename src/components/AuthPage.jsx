import { useState, useEffect, useRef } from 'react';

// ── Reusable sub-components ──────────────────────────────────

const Logo = () => (
  <div className="auth-logo">
    <div className="logo-icon" style={{ width: 44, height: 44, fontSize: '1.3rem', borderRadius: 12 }}>📋</div>
    <div>
      
      <div className="auth-logo-title">Your<span className="logo-dot">Clipboard</span></div>
      <div className="logo-dot">Welcome to PrivatePaste </div>
      <div className="auth-logo-sub">Your personal clipboard in the cloud</div>
    </div>
  </div>
);

const ErrorBanner = ({ msg }) =>
  msg ? <div className="error-banner"><span>⚠</span> {msg}</div> : null;

// ── OTP input — 6 individual boxes ──────────────────────────
const OtpInput = ({ value, onChange }) => {
  const inputsRef = useRef([]);
  const digits = value.split('');

  const handleChange = (i, e) => {
    const v = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = v;
    onChange(next.join(''));
    if (v && i < 5) inputsRef.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      const next = [...digits];
      next[i - 1] = '';
      onChange(next.join(''));
      inputsRef.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    onChange(pasted.padEnd(6, '').slice(0, 6));
    const focusIdx = Math.min(pasted.length, 5);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="otp-input-row">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          className={`otp-box ${digits[i] ? 'filled' : ''}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digits[i] || ''}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          autoComplete="one-time-code"
        />
      ))}
    </div>
  );
};

// ── Resend timer ─────────────────────────────────────────────
const ResendTimer = ({ onResend, loading }) => {
  const [secs, setSecs] = useState(30);

  useEffect(() => {
    setSecs(30);
    const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="resend-row">
      {secs > 0 ? (
        <span className="resend-timer">Resend code in {secs}s</span>
      ) : (
        <button className="auth-switch-link" onClick={onResend} disabled={loading}>
          {loading ? 'Sending…' : 'Resend code'}
        </button>
      )}
    </div>
  );
};

// ── Login form ───────────────────────────────────────────────
const LoginForm = ({ onLogin, onSwitchToRegister, loading, error, clearError }) => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [localErr, setLocalErr] = useState('');

  useEffect(() => { clearError(); }, []);

  const submit = async () => {
    setLocalErr('');
    if (!email.trim()) return setLocalErr('Email is required.');
    if (!password)     return setLocalErr('Password is required.');
    try { await onLogin(email.trim(), password); }
    catch {}  // error shown via prop
  };

  const onKey = (e) => e.key === 'Enter' && submit();
  const displayErr = localErr || error;

  return (
    <>
      <div className="auth-form">
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            onKeyDown={onKey} autoComplete="email" />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <div className="password-wrap">
            <input className="form-input" type={showPass ? 'text' : 'password'}
              placeholder="Your password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={onKey} autoComplete="current-password" />
            <button type="button" className="password-toggle"
              onClick={() => setShowPass(v => !v)} tabIndex={-1}>
              {showPass ? '○' : '●'}
            </button>
          </div>
        </div>
        <ErrorBanner msg={displayErr} />
        <button className="btn btn-primary btn-lg auth-submit" onClick={submit} disabled={loading}>
          {loading ? <><span className="spinner" /> Signing in…</> : '→ Sign In'}
        </button>
      </div>
      <p className="auth-switch">
        Don't have an account?{' '}
        <button className="auth-switch-link" onClick={onSwitchToRegister}>Create One </button><br /><br />
        <button className="auth-switch-link" >Credit goes to Mratunjay Patle..</button>
      </p>
    </>
  );
};

// ── Register Step 1 — fill in details ───────────────────────
const RegisterForm = ({ onSendOtp, onSwitchToLogin, loading, error, clearError }) => {
  const [name, setName]                   = useState('');
  const [email, setEmail]                 = useState('');
  const [password, setPassword]           = useState('');
  const [confirmPassword, setConfirm]     = useState('');
  const [showPass, setShowPass]           = useState(false);
  const [localErr, setLocalErr]           = useState('');

  useEffect(() => { clearError(); }, []);

  const submit = async () => {
    setLocalErr('');
    if (!name.trim())          return setLocalErr('Name is required.');
    if (!email.trim())         return setLocalErr('Email is required.');
    if (password.length < 6)   return setLocalErr('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setLocalErr('Passwords do not match.');
    try { await onSendOtp(name.trim(), email.trim(), password); }
    catch {}
  };

  const onKey = (e) => e.key === 'Enter' && submit();
  const displayErr = localErr || error;

  return (
    <>
      <div className="auth-form">
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" type="text" placeholder="John Doe"
            value={name} onChange={(e) => setName(e.target.value)}
            onKeyDown={onKey} autoComplete="name" />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            onKeyDown={onKey} autoComplete="email" />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <div className="password-wrap">
            <input className="form-input" type={showPass ? 'text' : 'password'}
              placeholder="Min. 6 characters" value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={onKey} autoComplete="new-password" />
            <button type="button" className="password-toggle"
              onClick={() => setShowPass(v => !v)} tabIndex={-1}>
              {showPass ? '○' : '●'}
            </button>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <input className="form-input" type={showPass ? 'text' : 'password'}
            placeholder="Repeat password" value={confirmPassword}
            onChange={(e) => setConfirm(e.target.value)}
            onKeyDown={onKey} autoComplete="new-password" />
        </div>
        <ErrorBanner msg={displayErr} />
        <button className="btn btn-primary btn-lg auth-submit" onClick={submit} disabled={loading}>
          {loading
            ? <><span className="spinner" /> Sending code…</>
            : '✉ Send Verification Code'}
        </button>
      </div>
      <p className="auth-switch">
        Already have an account?{' '}
        <button className="auth-switch-link" onClick={onSwitchToLogin}>Sign in</button>
      </p>
    </>
  );
};

// ── Register Step 2 — enter OTP ──────────────────────────────
const OtpForm = ({ email, onVerify, onResend, onBack, loading, error, clearError }) => {
  const [otp, setOtp]         = useState('');
  const [localErr, setLocalErr] = useState('');

  useEffect(() => { clearError(); }, []);

  const submit = async () => {
    setLocalErr('');
    if (otp.replace(/\D/g, '').length < 6)
      return setLocalErr('Please enter all 6 digits.');
    try { await onVerify(email, otp); }
    catch {}
  };

  const handleResend = async () => {
    setOtp('');
    setLocalErr('');
    try { await onResend(email); }
    catch {}
  };

  const displayErr = localErr || error;

  return (
    <>
      <div className="otp-section">
        <div className="otp-email-hint">
          <span className="otp-email-icon">✉</span>
          <div>
            <div className="otp-sent-label">Code sent to</div>
            <div className="otp-email-value">{email}</div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ textAlign: 'center', display: 'block' }}>
            Enter 6-digit verification code
          </label>
          <OtpInput value={otp} onChange={setOtp} />
        </div>

        <ErrorBanner msg={displayErr} />

        <button
          className="btn btn-primary btn-lg auth-submit"
          onClick={submit}
          disabled={loading || otp.replace(/\D/g, '').length < 6}
        >
          {loading
            ? <><span className="spinner" /> Verifying…</>
            : '✓ Verify & Create Account'}
        </button>

        <ResendTimer onResend={handleResend} loading={loading} />
      </div>

      <p className="auth-switch">
        <button className="auth-switch-link" onClick={onBack}>
          ← Change email or details
        </button>
      </p>
    </>
  );
};

// ── Main AuthPage ────────────────────────────────────────────
export const AuthPage = ({ onLogin, onSendOtp, onVerifyOtp, onResendOtp, loading, error, clearError }) => {
  // 'login' | 'register' | 'otp'
  const [mode, setMode]           = useState('login');
  const [pendingEmail, setPending] = useState('');

  const handleSendOtp = async (name, email, password) => {
    await onSendOtp(name, email, password);
    setPending(email);
    setMode('otp');
  };

  const handleBack = () => {
    clearError();
    setMode('register');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Logo />

        {/* Tab bar — only for login/register, not OTP */}
        {mode !== 'otp' && (
          <div className="auth-tabs">
            <button className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { clearError(); setMode('login'); }}>
              Sign In
            </button>
            <button className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { clearError(); setMode('register'); }}>
              Create Account
            </button>
          </div>
        )}

        {/* OTP step header replaces tabs */}
        {mode === 'otp' && (
          <div className="otp-step-header">
            <div className="otp-step-badge">Step 2 of 2</div>
            <div className="otp-step-title">Verify your email</div>
          </div>
        )}

        {mode === 'login' && (
          <LoginForm
            onLogin={onLogin}
            onSwitchToRegister={() => { clearError(); setMode('register'); }}
            loading={loading} error={error} clearError={clearError}
          />
        )}
        {mode === 'register' && (
          <RegisterForm
            onSendOtp={handleSendOtp}
            onSwitchToLogin={() => { clearError(); setMode('login'); }}
            loading={loading} error={error} clearError={clearError}
          />
        )}
        {mode === 'otp' && (
          <OtpForm
            email={pendingEmail}
            onVerify={onVerifyOtp}
            onResend={onResendOtp}
            onBack={handleBack}
            loading={loading} error={error} clearError={clearError}
          />
        )}
      </div>
    </div>
  );
};
