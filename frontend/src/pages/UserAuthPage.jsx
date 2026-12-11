import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput';
import { forgotPassword, resetPassword, userLogin, userRegister } from '../services/api';

export default function UserAuthPage({ user, onAuthSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';
  const redirectMessage = location.state?.message || '';

  const [mode, setMode] = useState('signin'); // 'signin' | 'register' | 'forgot' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (mode === 'forgot') {
        const res = await forgotPassword(email);
        setIssuedCode(res.resetCode || '');
        setResetCode(res.resetCode || '');
        setPassword('');
        setMode('reset');
        setNotice(res.message || 'Reset code generated.');
        return;
      }

      if (mode === 'reset') {
        const res = await resetPassword(email, resetCode, password);
        setPassword('');
        setResetCode('');
        setIssuedCode('');
        setMode('signin');
        setNotice(res.message || 'Password updated successfully. Please sign in.');
        return;
      }

      const data =
        mode === 'signin'
          ? await userLogin(email, password)
          : await userRegister(name, email, password);
      onAuthSuccess({ token: data.token, name: data.username, role: data.role });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  const heading =
    mode === 'signin'
      ? 'Welcome Back'
      : mode === 'register'
      ? 'Create Account'
      : mode === 'forgot'
      ? 'Forgot Password'
      : 'Reset Password';

  const subtitle =
    mode === 'signin'
      ? 'Sign in to your AURA customer account.'
      : mode === 'register'
      ? 'Join AURA to save your shopping experience.'
      : mode === 'forgot'
      ? 'Enter your email to generate a 6-digit reset code.'
      : 'Enter the reset code and choose a new password.';

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="brand-mark">A</span>
          <h1>{heading}</h1>
          <p className="muted">{subtitle}</p>
        </div>

        {(mode === 'signin' || mode === 'register') && (
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={`auth-tab ${mode === 'signin' ? 'auth-tab-active' : ''}`}
              onClick={() => switchMode('signin')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Sign Up
            </button>
          </div>
        )}

        {redirectMessage && !error && !notice && mode === 'signin' && (
          <div className="alert alert-info">{redirectMessage}</div>
        )}
        {notice && <div className="alert alert-success">{notice}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {mode === 'reset' && issuedCode && (
          <div className="alert alert-info">
            Local dev reset code: <strong>{issuedCode}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          {mode === 'register' && (
            <label className="field">
              <span>Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                required
              />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@aura.com"
              required
              autoFocus
            />
          </label>

          {mode === 'reset' && (
            <label className="field">
              <span>6-Digit Reset Code</span>
              <input
                type="text"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="123456"
                required
              />
            </label>
          )}

          {mode !== 'forgot' && (
            <label className="field">
              <span>{mode === 'reset' ? 'New Password' : 'Password'}</span>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
          )}

          {mode === 'signin' && (
            <div className="forgot-row">
              <button
                type="button"
                className="link-inline"
                onClick={() => switchMode('forgot')}
              >
                Forgot password?
              </button>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
              ? 'Send Reset Code'
              : 'Update Password'}
          </button>

          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => switchMode('signin')}
            >
              Back to Sign In
            </button>
          )}
        </form>

        <div className="auth-footer">
          <Link to="/" className="muted">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
