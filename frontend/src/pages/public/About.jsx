import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Zap,
  Trophy,
  Salad,
  Dumbbell,
  Star,
  Target,
  Microscope,
  Handshake,
  ArrowRight,
} from "lucide-react";

import { PublicNav } from "../../components/Navbar";

const TEAM = [
  {
    name: " Omar Houssein",
    role: "Head Coach & Founder",
    bio: "10+ years in elite sports coaching. Former national athletics team trainer. Certified NSCA & ISSA.",
    icon: <Trophy size={42} />,
    level: "Founder",
  },
  {
    name: "Lena Shaer",
    role: "Nutrition Specialist",
    bio: "MSc in Sports Nutrition. Helped 300+ clients achieve body composition goals through science-based dieting.",
    icon: <Salad size={42} />,
    level: "Expert",
  },
  {
    name: "Rami Khalil",
    role: "Strength & Conditioning",
    bio: "Ex-powerlifting competitor. Specializes in progressive overload programming and injury-free training.",
    icon: <Dumbbell size={42} />,
    level: "Senior",
  },
  {
    name: "Dana Mansour",
    role: "Client Success Manager",
    bio: "Passionate about member experience. Ensures every client gets the support and motivation they need.",
    icon: <Star size={42} />,
    level: "Lead",
  },
];

const VALUES = [
  {
    icon: <Target size={32} />,
    title: "Results First",
    desc: "Every decision we make is driven by one question: does this get our clients better results?",
  },
  {
    icon: <Microscope size={32} />,
    title: "Science-Based",
    desc: "No fads, no shortcuts. Our programs are built on proven exercise science and nutritional research.",
  },
  {
    icon: <Handshake size={32} />,
    title: "Human Connection",
    desc: "Technology enhances the relationship, but it never replaces the bond between a great coach and their client.",
  },
  {
    icon: <Zap size={32} />,
    title: "Relentless Progress",
    desc: "We believe in continuous improvement — for our clients, our coaches, and our platform itself.",
  },
];

const MILESTONES = [
  { year: "2023", event: "CoachIt founded with a coach and 15 beta clients" },
  {
    year: "Early 2024",
    event: "Launched the full platform with workout + diet plan builder",
  },
  { year: "Mid 2024", event: "Reached 500 active members across 12 countries" },
  {
    year: "Late 2024",
    event: "Onboarded 50+ certified coaches from 8 specialties",
  },
  { year: "2025", event: "Crossed 2,000 members and 15,000 plans delivered" },
  {
    year: "2026",
    event: "Introducing AI-powered plan suggestions and progress tracking",
  },
];

export default function About() {
  const [hovered, setHovered] = useState(null);

  return (
    <div
      style={{
        background: "var(--void)",
        fontFamily: "var(--font-body)",
        overflowX: "hidden",
      }}
    >
      <PublicNav />

      <section
        style={{
          minHeight: "65vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "120px 24px 80px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)",
            backgroundSize: "70px 70px",
            maskImage:
              "radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(0,212,255,0.07) 0%, transparent 65%)",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            maxWidth: "780px",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(0,212,255,0.08)",
              border: "1px solid rgba(0,212,255,0.2)",
              borderRadius: "50px",
              padding: "5px 16px",
              marginBottom: "28px",
            }}
          >
            <Zap size={15} style={{ color: "var(--electric)" }} />

            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--text-dim)",
                fontWeight: 500,
                letterSpacing: "0.5px",
              }}
            >
              Built by athletes, for athletes
            </span>
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "clamp(3rem,9vw,7rem)",
              lineHeight: 0.95,
              letterSpacing: "-1px",
              marginBottom: "28px",
            }}
          >
            Elevate
            <br />
            <span style={{ color: "var(--electric)" }}> YOURSELF. </span>
            <br />
            WE Draw the path
          </h1>

          <p
            style={{
              fontSize: "clamp(1rem,2vw,1.15rem)",
              color: "var(--text-dim)",
              lineHeight: 1.8,
              maxWidth: "560px",
              margin: "0 auto",
            }}
          >
            CoachIt was born from a simple belief: everyone deserves access to
            elite-level coaching. We built the platform that makes it possible.
          </p>
        </div>
      </section>

      <section
        style={{
          padding: "100px 24px",
          maxWidth: "1100px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "60px",
            alignItems: "center",
          }}
          className="story-grid"
        >
          <div>
            <div
              style={{
                color: "var(--electric)",
                fontWeight: 700,
                fontSize: "0.75rem",
                letterSpacing: "3px",
                textTransform: "uppercase",
                marginBottom: "16px",
              }}
            >
              OUR STORY
            </div>

            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "clamp(2.2rem,4vw,3.2rem)",
                letterSpacing: "1px",
                marginBottom: "24px",
                lineHeight: 1,
              }}
            >
              FROM GYM FLOOR
              <br />
              TO GLOBAL{" "}
              <span style={{ color: "var(--electric)" }}>PLATFORM</span>
            </h2>

            <p
              style={{
                color: "var(--text-dim)",
                lineHeight: 1.85,
                fontSize: "0.95rem",
                marginBottom: "20px",
              }}
            >
              It started in 2023 when our founder Omar was frustrated watching
              talented coaches lose clients because they had no system —
              spreadsheets, WhatsApp messages, and handwritten plans were the
              "standard."
            </p>

            <p
              style={{
                color: "var(--text-dim)",
                lineHeight: 1.85,
                fontSize: "0.95rem",
                marginBottom: "20px",
              }}
            >
              Meanwhile, clients were paying for plans that sat in email
              inboxes. No tracking. No accountability. No results.
            </p>

            <p
              style={{
                color: "var(--text-dim)",
                lineHeight: 1.85,
                fontSize: "0.95rem",
              }}
            >
              We built CoachIt to change that. A unified platform where coaches
              deliver professional plans, clients follow along with full video
              guidance, and progress is visible to everyone involved.
            </p>
          </div>

          <div>
            {MILESTONES.map((milestone, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  gap: "16px",
                  marginBottom: "20px",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    flexShrink: 0,
                    paddingTop: "4px",
                  }}
                >
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background:
                        index === MILESTONES.length - 1
                          ? "var(--neon)"
                          : "var(--electric)",
                      boxShadow:
                        index === MILESTONES.length - 1
                          ? "0 0 10px rgba(57,255,20,0.5)"
                          : "0 0 8px rgba(0,212,255,0.4)",
                      flexShrink: 0,
                    }}
                  />

                  {index < MILESTONES.length - 1 && (
                    <div
                      style={{
                        width: "1px",
                        height: "28px",
                        background:
                          "linear-gradient(to bottom, rgba(0,212,255,0.3), rgba(0,212,255,0.05))",
                        marginTop: "4px",
                      }}
                    />
                  )}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color:
                        index === MILESTONES.length - 1
                          ? "var(--neon)"
                          : "var(--electric)",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                    }}
                  >
                    {milestone.year}
                  </div>

                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-dim)",
                      lineHeight: 1.6,
                    }}
                  >
                    {milestone.event}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          padding: "80px 24px",
          borderTop: "1px solid var(--border-subtle)",
          borderBottom: "1px solid var(--border-subtle)",
          background:
            "linear-gradient(180deg, transparent, rgba(0,212,255,0.02), transparent)",
        }}
      >
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "60px" }}>
            <div
              style={{
                color: "var(--neon)",
                fontWeight: 700,
                letterSpacing: "3px",
                textTransform: "uppercase",
                marginBottom: "14px",
                fontSize: "0.75rem",
              }}
            >
              WHAT DRIVES US
            </div>

            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "clamp(2.2rem,4vw,3.5rem)",
                letterSpacing: "1px",
              }}
            >
              OUR <span style={{ color: "var(--neon)" }}>VALUES</span>
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "16px",
            }}
          >
            {VALUES.map((value, index) => (
              <div
                key={index}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  padding: "28px 24px",
                  borderRadius: "var(--radius-lg)",
                  background:
                    hovered === index ? "var(--card-hover)" : "var(--card)",
                  border: `1px solid ${
                    hovered === index
                      ? "var(--border-bright)"
                      : "var(--border-subtle)"
                  }`,
                  transition: "var(--transition)",
                  transform: hovered === index ? "translateY(-4px)" : "none",
                }}
              >
                <div
                  style={{
                    marginBottom: "16px",
                    color: "var(--neon)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {value.icon}
                </div>

                <h3
                  style={{
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    marginBottom: "10px",
                    color:
                      hovered === index ? "var(--electric)" : "var(--text)",
                  }}
                >
                  {value.title}
                </h3>

                <p
                  style={{
                    color: "var(--text-dim)",
                    fontSize: "0.85rem",
                    lineHeight: 1.75,
                  }}
                >
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          padding: "100px 24px",
          maxWidth: "1100px",
          margin: "0 auto",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <div
            style={{
              color: "var(--orange)",
              fontWeight: 700,
              fontSize: "0.75rem",
              letterSpacing: "3px",
              textTransform: "uppercase",
              marginBottom: "14px",
            }}
          >
            THE TEAM
          </div>

          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "clamp(2.2rem,4vw,3.5rem)",
              letterSpacing: "1px",
            }}
          >
            COACHES WHO{" "}
            <span style={{ color: "var(--orange)" }}>WALK THE TALK</span>
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "20px",
          }}
        >
          {TEAM.map((member, index) => (
            <div
              key={index}
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "28px 24px",
                textAlign: "center",
                transition: "var(--transition)",
              }}
              onMouseEnter={event => {
                event.currentTarget.style.borderColor = "rgba(255,107,53,0.3)";
                event.currentTarget.style.transform = "translateY(-4px)";
              }}
              onMouseLeave={event => {
                event.currentTarget.style.borderColor = "var(--border-subtle)";
                event.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div
                style={{
                  marginBottom: "12px",
                  color: "var(--orange)",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {member.icon}
              </div>

              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  letterSpacing: "1px",
                  marginBottom: "4px",
                }}
              >
                {member.name}
              </div>

              <div
                style={{
                  fontSize: "0.78rem",
                  color: "var(--orange)",
                  fontWeight: 700,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  marginBottom: "14px",
                }}
              >
                {member.role}
              </div>

              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.82rem",
                  lineHeight: 1.7,
                }}
              >
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        style={{
          padding: "80px 24px",
          textAlign: "center",
          borderTop: "1px solid var(--border-subtle)",
          background:
            "radial-gradient(ellipse 50% 60% at 50% 0%, rgba(0,212,255,0.06) 0%, transparent 70%)",
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 900,
            fontSize: "clamp(2.5rem,6vw,5rem)",
            letterSpacing: "1px",
            marginBottom: "16px",
          }}
        >
          JOIN THE <span style={{ color: "var(--electric)" }}>MOVEMENT</span>
        </h2>

        <p
          style={{
            color: "var(--text-dim)",
            marginBottom: "40px",
            fontSize: "1rem",
            maxWidth: "440px",
            margin: "0 auto 40px",
            lineHeight: 1.7,
          }}
        >
          2,000+ members already training with expert coaches on CoachIt. Your
          transformation starts today.
        </p>

        <div
          style={{
            display: "flex",
            gap: "14px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Link
            to="/register"
            style={{
              padding: "15px 36px",
              borderRadius: "10px",
              background: "var(--electric)",
              color: "var(--void)",
              fontWeight: 800,
              fontSize: "0.95rem",
              boxShadow: "0 0 40px rgba(0,212,255,0.35)",
              transition: "var(--transition)",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
            onMouseEnter={event => {
              event.target.style.transform = "translateY(-3px)";
              event.target.style.boxShadow = "0 0 60px rgba(0,212,255,0.55)";
            }}
            onMouseLeave={event => {
              event.target.style.transform = "translateY(0)";
              event.target.style.boxShadow = "0 0 40px rgba(0,212,255,0.35)";
            }}
          >
            GET STARTED FREE
            <ArrowRight size={17} />
          </Link>

          <Link
            to="/contact"
            style={{
              padding: "15px 36px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "var(--text)",
              fontWeight: 600,
              fontSize: "0.95rem",
              transition: "var(--transition)",
              display: "inline-block",
            }}
            onMouseEnter={event => {
              event.target.style.borderColor = "rgba(0,212,255,0.4)";
              event.target.style.color = "var(--electric)";
            }}
            onMouseLeave={event => {
              event.target.style.borderColor = "rgba(255,255,255,0.12)";
              event.target.style.color = "var(--text)";
            }}
          >
            CONTACT US
          </Link>
        </div>
      </section>

      <footer
        style={{
          padding: "32px 24px",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
          maxWidth: "1280px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "1.3rem",
            letterSpacing: "2px",
            color: "var(--text-dim)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Zap size={21} style={{ color: "var(--electric)" }} fill="currentColor" />
          COACH<span style={{ color: "var(--electric)" }}>IT</span>
        </div>

        <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
          © {new Date().getFullYear()} CoachIt — All Rights Reserved
        </div>
      </footer>

      <style>{`
        @media(max-width:768px) {
          .story-grid {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
        }
      `}</style>
    </div>
  );
}