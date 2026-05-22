import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  TriangleAlert,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { PublicNav } from "../../components/Navbar";
import logo from "../../assets/logo.jpeg";

export default function Register() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirm: "",
    level: "beginner",
  });

  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (event) => {
    setForm({
      ...form,
      [key]: event.target.value,
    });
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    const { firstName, lastName, email, password, confirm, level } = form;

    if (!firstName || !lastName || !email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register(firstName, lastName, email, password, level);
      setSuccess(true);
      setTimeout(() => navigate("/client/request"), 2200);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "13px 16px",
    borderRadius: "10px",
    boxSizing: "border-box",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(0,212,255,0.12)",
    color: "var(--text)",
    fontSize: "0.92rem",
    outline: "none",
    transition: "var(--transition)",
  };

  const iFocus = (event) => {
    event.target.style.borderColor = "var(--electric)";
    event.target.style.boxShadow = "0 0 0 3px rgba(0,212,255,0.1)";
  };

  const iBlur = (event) => {
    event.target.style.borderColor = "rgba(0,212,255,0.12)";
    event.target.style.boxShadow = "none";
  };

  const LB = ({ children }) => (
    <label
      style={{
        display: "block",
        fontSize: "0.73rem",
        fontWeight: 700,
        color: "var(--text-muted)",
        letterSpacing: "1px",
        textTransform: "uppercase",
        marginBottom: "7px",
      }}
    >
      {children}
    </label>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--void)",
        fontFamily: "var(--font-body)",
      }}
    >
      <PublicNav />

      <div
        style={{
          minHeight: "calc(100vh - 68px)",
          marginTop: "68px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
        }}
      >
        {!success ? (
          <div
            style={{
              width: "100%",
              maxWidth: "500px",
              background: "var(--deep)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-xl)",
              padding: "48px 40px",
              boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "36px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "12px",
                    overflow: "hidden",
                    flexShrink: 0,
                    border: "1.5px solid rgba(0,212,255,0.22)",
                    boxShadow:
                      "0 0 18px rgba(0,212,255,0.28), 0 6px 18px rgba(0,0,0,0.35)",
                    background: "#0a1628",
                  }}
                >
                  <img
                    src={logo}
                    alt="CoachIt logo"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </div>

                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: "1.5rem",
                    letterSpacing: "2px",
                  }}
                >
                  COACH<span style={{ color: "var(--electric)" }}>IT</span>
                </span>
              </div>

              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                Create your free account
              </p>
            </div>

            {error && (
              <div
                style={{
                  background: "rgba(255,71,87,0.08)",
                  border: "1px solid rgba(255,71,87,0.2)",
                  borderRadius: "10px",
                  padding: "11px 14px",
                  color: "var(--danger)",
                  fontSize: "0.83rem",
                  marginBottom: "18px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <TriangleAlert size={17} />
                {error}
              </div>
            )}

            <form onSubmit={handleRegister}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                }}
              >
                <div style={{ marginBottom: "16px" }}>
                  <LB>First Name</LB>
                  <input
                    style={inputStyle}
                    type="text"
                    placeholder="John"
                    value={form.firstName}
                    onChange={set("firstName")}
                    onFocus={iFocus}
                    onBlur={iBlur}
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <LB>Last Name</LB>
                  <input
                    style={inputStyle}
                    type="text"
                    placeholder="Doe"
                    value={form.lastName}
                    onChange={set("lastName")}
                    onFocus={iFocus}
                    onBlur={iBlur}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB>Email</LB>
                <input
                  style={inputStyle}
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={set("email")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB>Password</LB>

                <div style={{ position: "relative" }}>
                  <input
                    style={{
                      ...inputStyle,
                      paddingRight: "48px",
                    }}
                    type={showPw ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={set("password")}
                    onFocus={iFocus}
                    onBlur={iBlur}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    style={{
                      position: "absolute",
                      right: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--text-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: "28px" }}>
                <LB>Confirm Password</LB>

                <input
                  style={{
                    ...inputStyle,
                    borderColor:
                      form.confirm && form.confirm !== form.password
                        ? "var(--danger)"
                        : "rgba(0,212,255,0.12)",
                  }}
                  type="password"
                  placeholder="Confirm password"
                  value={form.confirm}
                  onChange={set("confirm")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />

                {form.confirm && form.confirm !== form.password && (
                  <p
                    style={{
                      color: "var(--danger)",
                      fontSize: "0.75rem",
                      marginTop: "5px",
                    }}
                  >
                    Passwords do not match
                  </p>
                )}
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB>Fitness Level</LB>

                <select
                  style={{
                    ...inputStyle,
                    cursor: "pointer",
                    appearance: "none",
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                  }}
                  value={form.level}
                  onChange={set("level")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                >
                  <option
                    value="beginner"
                    style={{ background: "#080E17", color: "#E8F4F8" }}
                  >
                    Beginner
                  </option>

                  <option
                    value="intermediate"
                    style={{ background: "#080E17", color: "#E8F4F8" }}
                  >
                    Intermediate
                  </option>

                  <option
                    value="advanced"
                    style={{ background: "#080E17", color: "#E8F4F8" }}
                  >
                    Advanced
                  </option>
                </select>

                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.75rem",
                    marginTop: "6px",
                  }}
                >
                  Choose your current training experience.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: "10px",
                  border: "none",
                  cursor: loading ? "not-allowed" : "pointer",
                  background: loading
                    ? "rgba(0,212,255,0.4)"
                    : "var(--electric)",
                  color: "var(--void)",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  letterSpacing: "0.5px",
                  boxShadow: "var(--glow-sm)",
                  transition: "var(--transition)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
                onMouseEnter={(event) => {
                  if (!loading) {
                    event.target.style.boxShadow = "var(--glow-md)";
                    event.target.style.transform = "translateY(-2px)";
                  }
                }}
                onMouseLeave={(event) => {
                  event.target.style.boxShadow = "var(--glow-sm)";
                  event.target.style.transform = "translateY(0)";
                }}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      style={{ animation: "spin 1s linear infinite" }}
                    />
                    CREATING...
                  </>
                ) : (
                  <>
                    CREATE ACCOUNT
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <p
                style={{
                  textAlign: "center",
                  marginTop: "20px",
                  color: "var(--text-muted)",
                  fontSize: "0.85rem",
                }}
              >
                Already have an account?{" "}
                <Link
                  to="/login"
                  style={{
                    color: "var(--electric)",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  Sign in
                  <ArrowRight size={14} />
                </Link>
              </p>
            </form>
          </div>
        ) : (
          <div
            style={{
              width: "100%",
              maxWidth: "460px",
              textAlign: "center",
              background: "var(--deep)",
              border: "1px solid rgba(0,229,160,0.2)",
              borderRadius: "var(--radius-xl)",
              padding: "60px 40px",
              boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
            }}
          >
            <CheckCircle2
              size={76}
              style={{
                color: "var(--success)",
                marginBottom: "20px",
                filter: "drop-shadow(0 0 20px rgba(0,229,160,0.4))",
              }}
            />

            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "2.5rem",
                color: "var(--success)",
                letterSpacing: "2px",
                marginBottom: "12px",
              }}
            >
              ACCOUNT CREATED!
            </h2>

            <p
              style={{
                color: "var(--text-dim)",
                lineHeight: 1.8,
                marginBottom: "28px",
                fontSize: "0.92rem",
              }}
            >
              Welcome to CoachIt,{" "}
              <strong style={{ color: "var(--text)" }}>{form.firstName}</strong>
              !
              <br />
              Redirecting to your dashboard...
            </p>

            <div
              style={{
                height: "4px",
                background: "rgba(255,255,255,0.06)",
                borderRadius: "4px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  background:
                    "linear-gradient(90deg, var(--electric), var(--neon))",
                  borderRadius: "4px",
                  animation: "prog 2.2s linear forwards",
                }}
              />
            </div>
          </div>
        )}
      </div>

      <style>{`
        input::placeholder {
          color: rgba(232,244,248,0.16);
        }

        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px #080E17 inset !important;
          -webkit-text-fill-color: #E8F4F8 !important;
        }

        select option {
          background: #080E17;
          color: #E8F4F8;
        }

        @keyframes prog {
          from {
            width: 0%;
          }

          to {
            width: 100%;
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
