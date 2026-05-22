import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  Binary,
  LockKeyhole,
  TriangleAlert,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
} from 'lucide-react';

import { PublicNav } from '../../components/Navbar';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=email, 2=code, 3=new password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const inputStyle = {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '10px',
    boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(0,212,255,0.12)',
    color: 'var(--text)',
    fontSize: '0.93rem',
    outline: 'none',
    transition: 'var(--transition)',
  };

  const iFocus = event => {
    event.target.style.borderColor = 'var(--electric)';
    event.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)';
  };

  const iBlur = event => {
    event.target.style.borderColor = 'rgba(0,212,255,0.12)';
    event.target.style.boxShadow = 'none';
  };

  const handleSendCode = async event => {
    event.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      setSuccess('A 6-digit code has been sent. Check the server console (dev mode).');
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async event => {
    event.preventDefault();
    setError('');

    if (!code || code.length !== 6) {
      setError('Please enter the 6-digit code.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/auth/verify-reset-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid or expired code.');
      }

      setResetToken(data.resetToken);
      setSuccess('');
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async event => {
    event.preventDefault();
    setError('');

    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password.');
      }

      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stepTitles = ['FORGOT PASSWORD', 'VERIFY CODE', 'NEW PASSWORD'];

  const stepIcons = [
    <KeyRound size={46} />,
    <Binary size={46} />,
    <LockKeyhole size={46} />,
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--void)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <PublicNav />

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          marginTop: '68px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '440px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '36px',
            }}
          >
            {[1, 2, 3].map(stepNumber => (
              <React.Fragment key={stepNumber}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background:
                      step >= stepNumber
                        ? 'var(--electric)'
                        : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${
                      step >= stepNumber
                        ? 'var(--electric)'
                        : 'rgba(0,212,255,0.15)'
                    }`,
                    color:
                      step >= stepNumber ? 'var(--void)' : 'var(--text-muted)',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    transition: 'all 0.3s',
                    boxShadow:
                      step >= stepNumber
                        ? '0 0 12px rgba(0,212,255,0.35)'
                        : 'none',
                  }}
                >
                  {stepNumber}
                </div>

                {stepNumber < 3 && (
                  <div
                    style={{
                      width: '40px',
                      height: '1px',
                      background:
                        step > stepNumber
                          ? 'var(--electric)'
                          : 'rgba(0,212,255,0.15)',
                      transition: 'all 0.3s',
                    }}
                  />
                )}
              </React.Fragment>
            ))}
          </div>

          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '18px',
              padding: '40px 36px',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <div
                style={{
                  marginBottom: '12px',
                  color: 'var(--electric)',
                  filter: 'drop-shadow(0 0 10px rgba(0,212,255,0.4))',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                {stepIcons[step - 1]}
              </div>

              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: '1.8rem',
                  letterSpacing: '1px',
                  color: 'var(--text)',
                  marginBottom: '6px',
                }}
              >
                {stepTitles[step - 1]}
              </h1>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {step === 1 && "Enter your email and we'll send you a reset code."}
                {step === 2 && `Enter the 6-digit code sent for ${email}`}
                {step === 3 && 'Choose a new strong password for your account.'}
              </p>
            </div>

            {error && (
              <div
                style={{
                  background: 'rgba(255,71,87,0.08)',
                  border: '1px solid rgba(255,71,87,0.25)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  color: 'var(--danger)',
                  fontSize: '0.85rem',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <TriangleAlert size={17} />
                {error}
              </div>
            )}

            {success && (
              <div
                style={{
                  background: 'rgba(0,229,160,0.08)',
                  border: '1px solid rgba(0,229,160,0.25)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  color: 'var(--success)',
                  fontSize: '0.85rem',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <CheckCircle2 size={17} />
                {success}
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleSendCode}>
                <div style={{ marginBottom: '24px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                    }}
                  >
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    style={inputStyle}
                    onFocus={iFocus}
                    onBlur={iBlur}
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '10px',
                    background: loading
                      ? 'rgba(0,212,255,0.5)'
                      : 'var(--electric)',
                    color: 'var(--void)',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    border: 'none',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 0 25px rgba(0,212,255,0.25)',
                    transition: 'var(--transition)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={18}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                      SENDING...
                    </>
                  ) : (
                    <>
                      SEND RESET CODE
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyCode}>
                <div style={{ marginBottom: '24px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                    }}
                  >
                    6-Digit Code
                  </label>

                  <input
                    type="text"
                    value={code}
                    onChange={event =>
                      setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="000000"
                    maxLength={6}
                    style={{
                      ...inputStyle,
                      fontSize: '1.6rem',
                      letterSpacing: '10px',
                      textAlign: 'center',
                      fontWeight: 700,
                    }}
                    onFocus={iFocus}
                    onBlur={iBlur}
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '10px',
                    background: loading
                      ? 'rgba(0,212,255,0.5)'
                      : 'var(--electric)',
                    color: 'var(--void)',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    border: 'none',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 0 25px rgba(0,212,255,0.25)',
                    transition: 'var(--transition)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={18}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                      VERIFYING...
                    </>
                  ) : (
                    <>
                      VERIFY CODE
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError('');
                    setSuccess('');
                  }}
                  style={{
                    width: '100%',
                    marginTop: '10px',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    color: 'var(--text-dim)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                  }}
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleResetPassword}>
                <div style={{ marginBottom: '16px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                    }}
                  >
                    New Password
                  </label>

                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={newPassword}
                      onChange={event => setNewPassword(event.target.value)}
                      placeholder="Min. 6 characters"
                      style={{
                        ...inputStyle,
                        paddingRight: '50px',
                      }}
                      onFocus={iFocus}
                      onBlur={iBlur}
                      autoFocus
                    />

                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      style={{
                        position: 'absolute',
                        right: '14px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                    }}
                  >
                    Confirm Password
                  </label>

                  <input
                    type={showPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={event => setConfirmPassword(event.target.value)}
                    placeholder="Repeat password"
                    style={inputStyle}
                    onFocus={iFocus}
                    onBlur={iBlur}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '10px',
                    background: loading
                      ? 'rgba(0,212,255,0.5)'
                      : 'var(--electric)',
                    color: 'var(--void)',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    border: 'none',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 0 25px rgba(0,212,255,0.25)',
                    transition: 'var(--transition)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={18}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                      RESETTING...
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={18} />
                      RESET PASSWORD
                    </>
                  )}
                </button>
              </form>
            )}

            <div
              style={{
                textAlign: 'center',
                marginTop: '24px',
                fontSize: '0.83rem',
                color: 'var(--text-muted)',
              }}
            >
              Remember your password?{' '}
              <Link
                to="/login"
                style={{
                  color: 'var(--electric)',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                Sign in
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        input::placeholder {
          color: rgba(232,244,248,0.18);
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}