import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Trophy,
  MessageCircle,
  TriangleAlert,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { PublicNav } from '../../components/Navbar';
import logo from '../../assets/logo.jpeg';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async event => {
    event.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      const user = await login(email, password);

      if (user.role === 'coach') {
        navigate('/coach/clients');
      } else {
        navigate('/client/plans');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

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

  const inputFocus = event => {
    event.target.style.borderColor = 'var(--electric)';
    event.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)';
  };

  const inputBlur = event => {
    event.target.style.borderColor = 'rgba(0,212,255,0.12)';
    event.target.style.boxShadow = 'none';
  };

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
          minHeight: 'calc(100vh - 68px)',
          marginTop: '68px',
        }}
      >
        <div
          className="login-left"
          style={{
            flex: 1,
            background: 'var(--deep)',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(0,212,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.05) 1px, transparent 1px)',
              backgroundSize: '50px 50px',
            }}
          />

          <div
            style={{
              position: 'absolute',
              width: '500px',
              height: '500px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 65%)',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%,-50%)',
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 1,
              textAlign: 'center',
              maxWidth: '400px',
            }}
          >
            <div
              style={{
                width: '150px',
                height: '150px',
                margin: '0 auto 24px',
                borderRadius: '28px',
                overflow: 'hidden',
                border: '1px solid rgba(0,212,255,0.25)',
                boxShadow:
                  '0 0 34px rgba(0,212,255,0.35), 0 18px 50px rgba(0,0,0,0.45)',
                background: '#0a1628',
              }}
            >
              <img
                src={logo}
                alt="CoachIt logo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: '3rem',
                letterSpacing: '2px',
                marginBottom: '16px',
                color: 'var(--text)',
              }}
            >
              WELCOME
              <br />
              <span style={{ color: 'var(--electric)' }}>BACK</span>
            </h2>

            <p
              style={{
                color: 'var(--text-dim)',
                lineHeight: 1.8,
                fontSize: '0.92rem',
              }}
            >
              Your coach and your plans are waiting.
              <br />
              Log in and keep pushing forward.
            </p>

            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                marginTop: '40px',
                flexWrap: 'wrap',
              }}
            >
              {[
                {
                  icon: <Zap size={15} />,
                  text: '24h Plan Delivery',
                },
                {
                  icon: <Trophy size={15} />,
                  text: '98% Success Rate',
                },
                {
                  icon: <MessageCircle size={15} />,
                  text: 'Direct Messaging',
                },
              ].map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    background: 'rgba(0,212,255,0.07)',
                    border: '1px solid rgba(0,212,255,0.15)',
                    borderRadius: '50px',
                    padding: '7px 14px',
                    fontSize: '0.78rem',
                    color: 'var(--text-dim)',
                    fontWeight: 500,
                  }}
                >
                  <span
                    style={{
                      color: 'var(--electric)',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {item.icon}
                  </span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="login-right"
          style={{
            width: '460px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px 40px',
            background: 'var(--void)',
          }}
        >
          <div style={{ width: '100%' }}>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: '2.5rem',
                letterSpacing: '1px',
                marginBottom: '6px',
                color: 'var(--text)',
              }}
            >
              SIGN IN
            </h1>

            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.88rem',
                marginBottom: '36px',
              }}
            >
              Don't have an account?{' '}
              <Link
                to="/register"
                style={{
                  color: 'var(--electric)',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                Register free
                <ArrowRight size={14} />
              </Link>
            </p>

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

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '18px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.75rem',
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
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />
              </div>

              <div style={{ marginBottom: '28px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  Password
                </label>

                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    placeholder="Password"
                    style={{
                      ...inputStyle,
                      paddingRight: '50px',
                    }}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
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
                      lineHeight: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div
                style={{
                  textAlign: 'right',
                  marginTop: '-16px',
                  marginBottom: '28px',
                }}
              >
                <Link
                  to="/forgot-password"
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.82rem',
                    textDecoration: 'none',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={event => {
                    event.target.style.color = 'var(--electric)';
                  }}
                  onMouseLeave={event => {
                    event.target.style.color = 'var(--text-muted)';
                  }}
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '15px',
                  borderRadius: '10px',
                  background: loading
                    ? 'rgba(0,212,255,0.5)'
                    : 'var(--electric)',
                  color: 'var(--void)',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  letterSpacing: '0.5px',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 0 30px rgba(0,212,255,0.25)',
                  transition: 'var(--transition)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
                onMouseEnter={event => {
                  if (!loading) {
                    event.target.style.boxShadow =
                      '0 0 50px rgba(0,212,255,0.45)';
                    event.target.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={event => {
                  event.target.style.boxShadow =
                    '0 0 30px rgba(0,212,255,0.25)';
                  event.target.style.transform = 'translateY(0)';
                }}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      style={{ animation: 'spin 1s linear infinite' }}
                    />
                    SIGNING IN...
                  </>
                ) : (
                  <>
                    SIGN IN
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        input::placeholder {
          color: rgba(232,244,248,0.18);
        }

        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px #080E17 inset !important;
          -webkit-text-fill-color: #E8F4F8 !important;
        }

        @media(max-width:900px) {
          .login-left {
            display: none !important;
          }

          .login-right {
            width: 100% !important;
          }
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