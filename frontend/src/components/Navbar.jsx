import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  UsersRound,
  MailCheck,
  MessageCircle,
  Dumbbell,
  Salad,
  Ban,
  Settings,
  ClipboardList,
  UserRound,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.jpeg";

/* ── LOGO COMPONENT ── */
function Logo({ size = "md" }) {
  const sizes = {
    sm: { img: "32px", fontSize: "1.1rem" },
    md: { img: "42px", fontSize: "1.5rem" },
    lg: { img: "52px", fontSize: "1.7rem" },
  };

  const s = sizes[size];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <div
        style={{
          width: s.img,
          height: s.img,
          borderRadius: "10px",
          overflow: "hidden",
          boxShadow:
            "0 0 16px rgba(0,212,255,0.25), 0 4px 12px rgba(0,0,0,0.4)",
          flexShrink: 0,
          border: "1.5px solid rgba(0,212,255,0.2)",
          background: "#0a1628",
        }}
      >
        <img
          src={logo}
          alt="CoachIt"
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
          fontSize: s.fontSize,
          fontWeight: 800,
          letterSpacing: "2px",
          color: "var(--text)",
          lineHeight: 1,
        }}
      >
        COACH<span style={{ color: "var(--electric)" }}>IT</span>
      </span>
    </div>
  );
}

/* ── PUBLIC TOPBAR ── */
export function PublicNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);

    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => setOpen(false), [location]);

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 999,
          height: "68px",
          background: scrolled ? "rgba(5,10,15,0.96)" : "transparent",
          borderBottom: scrolled
            ? "1px solid rgba(0,212,255,0.1)"
            : "1px solid transparent",
          backdropFilter: scrolled ? "blur(24px)" : "none",
          transition: "all 0.4s ease",
        }}
      >
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "0 32px",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link to="/" style={{ textDecoration: "none" }}>
            <Logo size="md" />
          </Link>

          <div
            style={{ display: "flex", alignItems: "center", gap: "40px" }}
            className="nav-desktop"
          >
            {["Home", "About", "Contact"].map(n => (
              <Link
                key={n}
                to={n === "Home" ? "/" : `/${n.toLowerCase()}`}
                style={{
                  color: "var(--text-dim)",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                  letterSpacing: "0.5px",
                  transition: "var(--transition)",
                }}
                onMouseEnter={e => {
                  e.target.style.color = "var(--electric)";
                }}
                onMouseLeave={e => {
                  e.target.style.color = "var(--text-dim)";
                }}
              >
                {n}
              </Link>
            ))}

            <div style={{ display: "flex", gap: "10px" }}>
              <Link
                to="/login"
                style={{
                  padding: "9px 22px",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  transition: "var(--transition)",
                }}
                onMouseEnter={e => {
                  e.target.style.borderColor = "var(--electric)";
                  e.target.style.color = "var(--electric)";
                }}
                onMouseLeave={e => {
                  e.target.style.borderColor = "var(--border)";
                  e.target.style.color = "var(--text)";
                }}
              >
                Log In
              </Link>

              <Link
                to="/register"
                style={{
                  padding: "9px 22px",
                  borderRadius: "8px",
                  background: "var(--electric)",
                  color: "var(--void)",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  transition: "var(--transition)",
                  boxShadow: "var(--glow-sm)",
                }}
                onMouseEnter={e => {
                  e.target.style.boxShadow = "var(--glow-md)";
                  e.target.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={e => {
                  e.target.style.boxShadow = "var(--glow-sm)";
                  e.target.style.transform = "translateY(0)";
                }}
              >
                Get Started
              </Link>
            </div>
          </div>

          <button
            className="hamburger"
            onClick={() => setOpen(!open)}
            style={{
              display: "none",
              background: "none",
              border: "none",
              cursor: "pointer",
              flexDirection: "column",
              gap: "5px",
              padding: "4px",
            }}
          >
            {[0, 1, 2].map(i => (
              <span
                key={i}
                style={{
                  display: "block",
                  width: "24px",
                  height: "2px",
                  background: "var(--electric)",
                  borderRadius: "2px",
                }}
              />
            ))}
          </button>
        </div>
      </nav>

      {open && (
        <div
          style={{
            position: "fixed",
            top: "68px",
            left: 0,
            right: 0,
            zIndex: 998,
            background: "rgba(5,10,15,0.98)",
            borderBottom: "1px solid var(--border)",
            padding: "24px 32px 32px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {["/", "/about", "/contact"].map((path, index) => (
            <Link
              key={path}
              to={path}
              style={{
                color: "var(--text-dim)",
                padding: "14px 0",
                borderBottom: "1px solid var(--border-subtle)",
                fontSize: "1rem",
                fontWeight: 500,
              }}
            >
              {["Home", "About", "Contact"][index]}
            </Link>
          ))}

          <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
            <Link
              to="/login"
              style={{
                flex: 1,
                textAlign: "center",
                padding: "12px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
                color: "var(--text)",
                fontWeight: 600,
              }}
            >
              Log In
            </Link>

            <Link
              to="/register"
              style={{
                flex: 1,
                textAlign: "center",
                padding: "12px",
                borderRadius: "8px",
                background: "var(--electric)",
                color: "var(--void)",
                fontWeight: 700,
              }}
            >
              Register
            </Link>
          </div>
        </div>
      )}

      <style>{`
        @media(max-width:768px) {
          .nav-desktop {
            display: none !important;
          }

          .hamburger {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
}

/* ── SIDEBAR for authenticated users ── */
const coachNav = [
  { icon: <UsersRound size={18} />, label: "My Clients", path: "/coach/clients" },
  { icon: <MailCheck size={18} />, label: "Requests", path: "/coach/requests" },
  { icon: <MessageCircle size={18} />, label: "Messages", path: "/coach/messages" },
  { icon: <Dumbbell size={18} />, label: "Exercises", path: "/coach/exercises" },
  { icon: <Salad size={18} />, label: "Food Library", path: "/coach/food" },
  { icon: <Ban size={18} />, label: "Disabled", path: "/coach/disabled" },
  { icon: <Settings size={18} />, label: "Settings", path: "/coach/settings" },
];

const clientNav = [
  { icon: <ClipboardList size={18} />, label: "Request Plan", path: "/client/request" },
  { icon: <Dumbbell size={18} />, label: "My Plans", path: "/client/plans" },
  { icon: <MessageCircle size={18} />, label: "Messages", path: "/client/messages" },
  { icon: <UserRound size={18} />, label: "Profile", path: "/client/profile" },
  { icon: <Settings size={18} />, label: "Settings", path: "/client/settings" },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user?.role === "coach" ? coachNav : clientNav;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const SidebarContent = () => (
    <div
      style={{
        width: "240px",
        height: "100vh",
        background: "var(--deep)",
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          padding: "18px 16px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <Link to="/" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                overflow: "hidden",
                flexShrink: 0,
                boxShadow:
                  "0 0 14px rgba(0,212,255,0.2), 0 3px 10px rgba(0,0,0,0.4)",
                border: "1.5px solid rgba(0,212,255,0.18)",
                background: "#0a1628",
              }}
            >
              <img
                src={logo}
                alt="CoachIt"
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
                fontSize: "1.4rem",
                fontWeight: 800,
                letterSpacing: "2px",
                color: "var(--text)",
              }}
            >
              COACH<span style={{ color: "var(--electric)" }}>IT</span>
            </span>
          </div>
        </Link>
      </div>

      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              flexShrink: 0,
              background: "linear-gradient(135deg, var(--electric), #0099CC)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "1rem",
              color: "var(--void)",
              boxShadow: "var(--glow-sm)",
            }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: "0.88rem",
                color: "var(--text)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {user?.name}
            </div>

            <div
              style={{
                fontSize: "0.72rem",
                fontWeight: 600,
                letterSpacing: "1px",
                color:
                  user?.role === "coach" ? "var(--neon)" : "var(--electric)",
                textTransform: "uppercase",
              }}
            >
              {user?.role}
            </div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: "12px 12px", overflowY: "auto" }}>
        {navItems.map(item => {
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "11px 12px",
                borderRadius: "10px",
                marginBottom: "2px",
                color: active ? "var(--electric)" : "var(--text-dim)",
                background: active ? "rgba(0,212,255,0.1)" : "transparent",
                fontWeight: active ? 600 : 400,
                fontSize: "0.88rem",
                transition: "var(--transition)",
                textDecoration: "none",
                borderLeft: active
                  ? "3px solid var(--electric)"
                  : "3px solid transparent",
              }}
              onMouseEnter={e => {
                if (!active) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.color = "var(--text)";
                }
              }}
              onMouseLeave={e => {
                if (!active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--text-dim)";
                }
              }}
            >
              <span
                style={{
                  width: "20px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </span>

              {item.label}
            </Link>
          );
        })}
      </nav>

      <div
        style={{
          padding: "16px 12px",
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "11px 12px",
            borderRadius: "10px",
            background: "transparent",
            border: "1px solid rgba(255,71,87,0.2)",
            color: "var(--danger)",
            fontWeight: 600,
            fontSize: "0.88rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            transition: "var(--transition)",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(255,71,87,0.08)";
            e.currentTarget.style.borderColor = "var(--danger)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "rgba(255,71,87,0.2)";
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="sidebar-desktop">
        <SidebarContent />
      </div>

      <div
        className="sidebar-mobile"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 200,
          height: "60px",
          background: "var(--deep)",
          borderBottom: "1px solid var(--border-subtle)",
          display: "none",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
        }}
      >
        <Link to="/" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                overflow: "hidden",
                flexShrink: 0,
                boxShadow: "0 0 10px rgba(0,212,255,0.2)",
                border: "1px solid rgba(0,212,255,0.2)",
                background: "#0a1628",
              }}
            >
              <img
                src={logo}
                alt="CoachIt"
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
                fontSize: "1.3rem",
                fontWeight: 800,
                letterSpacing: "2px",
                color: "var(--text)",
              }}
            >
              COACH<span style={{ color: "var(--electric)" }}>IT</span>
            </span>
          </div>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            padding: "4px",
          }}
        >
          {[0, 1, 2].map(i => (
            <span
              key={i}
              style={{
                display: "block",
                width: "22px",
                height: "2px",
                background: "var(--electric)",
                borderRadius: "2px",
              }}
            />
          ))}
        </button>
      </div>

      {mobileOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 300 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.7)",
            }}
            onClick={() => setMobileOpen(false)}
          />

          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "260px",
              background: "var(--deep)",
              zIndex: 301,
              overflowY: "auto",
            }}
          >
            <SidebarContent />
          </div>
        </div>
      )}

      <style>{`
        @media(min-width:769px) {
          .sidebar-mobile {
            display: none !important;
          }
        }

        @media(max-width:768px) {
          .sidebar-desktop {
            display: none !important;
          }

          .sidebar-mobile {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
}

/* ── Dashboard Layout wrapper ── */
export function DashLayout({ children }) {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--void)",
      }}
    >
      <Sidebar />

      <main
        style={{
          marginLeft: "240px",
          flex: 1,
          minHeight: "100vh",
        }}
        className="dash-main"
      >
        {children}
      </main>

      <style>{`
        @media(max-width:768px) {
          .dash-main {
            margin-left: 0 !important;
            padding-top: 60px !important;
          }
        }
      `}</style>
    </div>
  );
}