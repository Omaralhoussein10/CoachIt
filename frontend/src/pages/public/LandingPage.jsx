import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Target,
  BarChart3,
  MessageCircle,
  Flame,
  ShieldCheck,
  CheckCircle2,
  Rocket,
  ClipboardList,
  Trophy,
  ArrowRight,
  Dumbbell,
} from 'lucide-react';

import { PublicNav } from '../../components/Navbar';

const features = [
  {
    icon: <Zap size={24} />,
    label: 'Instant Plans',
    desc: 'Custom workout & diet plans built by certified coaches within 24 hours of your request.',
  },
  {
    icon: <Target size={24} />,
    label: 'YouTube Guides',
    desc: 'Every exercise comes with curated YouTube video links so you always train with perfect form.',
  },
  {
    icon: <BarChart3 size={24} />,
    label: 'Full Tracking',
    desc: 'Start/end dates, progress visibility, and real-time updates keep you on track every single day.',
  },
  {
    icon: <MessageCircle size={24} />,
    label: 'Direct Messaging',
    desc: 'Your coach sends updates, motivation, and plan revisions straight to your dashboard.',
  },
  {
    icon: <Flame size={24} />,
    label: 'Multi-Role Platform',
    desc: 'Coaches manage unlimited clients. Clients get a personalized fitness command center.',
  },
  {
    icon: <ShieldCheck size={24} />,
    label: 'Secure & Private',
    desc: 'Role-based access control ensures your data stays protected at every level.',
  },
];

const stats = [
  { n: '2K+', l: 'Active Members' },
  { n: '98%', l: 'Success Rate' },
  { n: '150+', l: 'Expert Coaches' },
  { n: '15K+', l: 'Plans Delivered' },
];

const plans = [
  {
    name: 'Starter',
    price: '29',
    period: '/mo',
    color: 'var(--electric)',
    features: [
      '1 Plan (Workout OR Diet)',
      'Monthly Check-in',
      'Message Support',
      'Exercise Video Library',
    ],
  },
  {
    name: 'Pro',
    price: '59',
    period: '/mo',
    color: 'var(--neon)',
    badge: 'MOST POPULAR',
    features: [
      'Both Workout + Diet Plans',
      'Weekly Check-ins',
      'Priority Messaging',
      'Full Food Library Access',
      'Custom Macro Targets',
    ],
  },
  {
    name: 'Elite',
    price: '99',
    period: '/mo',
    color: 'var(--orange)',
    features: [
      'Everything in Pro',
      'Daily Coach Access',
      'Form Review Videos',
      'Supplement Guidance',
      'Bi-weekly Plan Updates',
    ],
  },
];

export default function LandingPage() {
  const [hovered, setHovered] = useState(null);
  const [planHover, setPlanHover] = useState(null);
  const [count, setCount] = useState({
    members: 0,
    coaches: 0,
    plans: 0,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const targets = {
        members: 2000,
        coaches: 150,
        plans: 15000,
      };

      const steps = 60;
      let step = 0;

      const interval = setInterval(() => {
        step++;

        setCount({
          members: Math.floor((targets.members / steps) * step),
          coaches: Math.floor((targets.coaches / steps) * step),
          plans: Math.floor((targets.plans / steps) * step),
        });

        if (step >= steps) {
          clearInterval(interval);
        }
      }, 25);
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      style={{
        background: 'var(--void)',
        fontFamily: 'var(--font-body)',
        overflowX: 'hidden',
      }}
    >
      <PublicNav />

      <section
        style={{
          minHeight: '100vh',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: '80px 24px 40px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            background: 'var(--void)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              width: '700px',
              height: '700px',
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
              position: 'absolute',
              inset: 0,
              backgroundImage: `
                linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)
              `,
              backgroundSize: '80px 80px',
              maskImage:
                'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: '15%',
              right: '-5%',
              width: '3px',
              height: '60%',
              background:
                'linear-gradient(to bottom, transparent, var(--electric), transparent)',
              opacity: 0.3,
              transform: 'rotate(15deg)',
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: '20%',
              right: '8%',
              width: '1px',
              height: '40%',
              background:
                'linear-gradient(to bottom, transparent, rgba(0,212,255,0.5), transparent)',
              opacity: 0.4,
              transform: 'rotate(15deg)',
            }}
          />
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            textAlign: 'center',
            maxWidth: '900px',
          }}
        >
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(4rem, 12vw, 9rem)',
              lineHeight: 0.92,
              letterSpacing: '-1px',
              marginBottom: '8px',
              color: 'var(--text)',
            }}
          >
            YOUR STRONGEST
          </h1>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(4rem, 12vw, 9rem)',
              lineHeight: 0.92,
              letterSpacing: '-1px',
              marginBottom: '8px',
              color: 'transparent',
              WebkitTextStroke: '2px var(--electric)',
              textShadow: '0 0 80px rgba(0,212,255,0.3)',
            }}
          >
            VERSION
          </h1>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(4rem, 12vw, 9rem)',
              lineHeight: 0.92,
              letterSpacing: '-1px',
              marginBottom: '36px',
              background: 'linear-gradient(90deg, var(--electric), var(--neon))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            STARTS HERE
          </h1>

          <p
            style={{
              fontSize: 'clamp(1rem, 2vw, 1.2rem)',
              color: 'var(--text-dim)',
              lineHeight: 1.75,
              marginBottom: '48px',
              maxWidth: '560px',
              margin: '0 auto 48px',
            }}
          >
            Expert coaches. Custom plans. Real results.
            <br />
            Join the platform built for athletes who are serious about progress.
          </p>

          <div
            style={{
              display: 'flex',
              gap: '14px',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Link
              to="/register"
              style={{
                padding: '16px 40px',
                borderRadius: '10px',
                background: 'var(--electric)',
                color: 'var(--void)',
                fontWeight: 800,
                fontSize: '0.95rem',
                letterSpacing: '0.5px',
                boxShadow: '0 0 40px rgba(0,212,255,0.4)',
                transition: 'var(--transition)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onMouseEnter={event => {
                event.target.style.transform = 'translateY(-3px)';
                event.target.style.boxShadow =
                  '0 0 60px rgba(0,212,255,0.6)';
              }}
              onMouseLeave={event => {
                event.target.style.transform = 'translateY(0)';
                event.target.style.boxShadow =
                  '0 0 40px rgba(0,212,255,0.4)';
              }}
            >
              START FREE
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/about"
              style={{
                padding: '16px 40px',
                borderRadius: '10px',
                background: 'transparent',
                color: 'var(--text)',
                fontWeight: 600,
                fontSize: '0.95rem',
                border: '1px solid rgba(255,255,255,0.12)',
                transition: 'var(--transition)',
              }}
              onMouseEnter={event => {
                event.target.style.borderColor = 'rgba(0,212,255,0.4)';
                event.target.style.color = 'var(--electric)';
              }}
              onMouseLeave={event => {
                event.target.style.borderColor = 'rgba(255,255,255,0.12)';
                event.target.style.color = 'var(--text)';
              }}
            >
              WATCH DEMO
            </Link>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '20px',
              justifyContent: 'center',
              marginTop: '64px',
              flexWrap: 'wrap',
            }}
          >
            {[
              {
                icon: <CheckCircle2 size={16} />,
                text: 'No credit card required',
              },
              {
                icon: <Zap size={16} />,
                text: 'Plans ready in 24h',
              },
              {
                icon: <Target size={16} />,
                text: 'Cancel anytime',
              },
            ].map((badge, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  color: 'var(--text-muted)',
                  fontSize: '0.82rem',
                }}
              >
                <span
                  style={{
                    color: 'var(--electric)',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {badge.icon}
                </span>
                {badge.text}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '32px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: '24px',
              height: '38px',
              border: '2px solid rgba(0,212,255,0.3)',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'center',
              paddingTop: '6px',
            }}
          >
            <div
              style={{
                width: '3px',
                height: '8px',
                background: 'var(--electric)',
                borderRadius: '2px',
                animation: 'scrollBob 1.8s ease infinite',
              }}
            />
          </div>
        </div>
      </section>

      <div
        style={{
          background: 'var(--electric)',
          padding: '20px 0',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '80px',
            justifyContent: 'center',
            flexWrap: 'wrap',
            padding: '0 40px',
          }}
        >
          {stats.map((stat, index) => (
            <div key={index} style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: '2rem',
                  color: 'var(--void)',
                  letterSpacing: '1px',
                }}
              >
                {stat.n}
              </div>

              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'rgba(5,10,15,0.65)',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                }}
              >
                {stat.l}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section
        style={{
          padding: '120px 24px',
          maxWidth: '1280px',
          margin: '0 auto',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '72px' }}>
          <div
            style={{
              color: 'var(--electric)',
              fontWeight: 700,
              fontSize: '0.78rem',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '14px',
            }}
          >
            BUILT FOR PERFORMANCE
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              letterSpacing: '1px',
              marginBottom: '16px',
            }}
          >
            EVERYTHING YOUR
            <br />
            <span style={{ color: 'var(--electric)' }}>
              TRANSFORMATION NEEDS
            </span>
          </h2>

          <p
            style={{
              color: 'var(--text-dim)',
              fontSize: '1rem',
              maxWidth: '480px',
              margin: '0 auto',
              lineHeight: 1.7,
            }}
          >
            One platform. Coaches and clients. Zero friction.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '20px',
          }}
        >
          {features.map((feature, index) => (
            <div
              key={index}
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
              style={{
                padding: '32px',
                borderRadius: 'var(--radius-lg)',
                background: hovered === index ? 'var(--card-hover)' : 'var(--card)',
                border: `1px solid ${
                  hovered === index
                    ? 'var(--border-bright)'
                    : 'var(--border-subtle)'
                }`,
                transition: 'var(--transition)',
                cursor: 'default',
                transform: hovered === index ? 'translateY(-4px)' : 'none',
                boxShadow:
                  hovered === index
                    ? '0 12px 40px rgba(0,212,255,0.12)'
                    : 'none',
              }}
            >
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '12px',
                  marginBottom: '20px',
                  background:
                    hovered === index
                      ? 'rgba(0,212,255,0.2)'
                      : 'rgba(0,212,255,0.08)',
                  border: '1px solid rgba(0,212,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'var(--transition)',
                  color: 'var(--electric)',
                }}
              >
                {feature.icon}
              </div>

              <h3
                style={{
                  fontWeight: 700,
                  fontSize: '1rem',
                  marginBottom: '10px',
                  color:
                    hovered === index ? 'var(--electric)' : 'var(--text)',
                }}
              >
                {feature.label}
              </h3>

              <p
                style={{
                  color: 'var(--text-dim)',
                  fontSize: '0.88rem',
                  lineHeight: 1.75,
                }}
              >
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        style={{
          padding: '100px 24px',
          background:
            'linear-gradient(180deg, transparent, rgba(0,212,255,0.03), transparent)',
          borderTop: '1px solid var(--border-subtle)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              color: 'var(--neon)',
              fontWeight: 700,
              fontSize: '0.78rem',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '14px',
            }}
          >
            THE PROCESS
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              marginBottom: '64px',
              letterSpacing: '1px',
            }}
          >
            4 STEPS TO YOUR
            <br />
            <span style={{ color: 'var(--neon)' }}>NEW PHYSIQUE</span>
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0',
              position: 'relative',
            }}
          >
            {[
              {
                num: '01',
                title: 'Register Free',
                desc: 'Create your account in 60 seconds. No credit card needed to get started.',
                icon: <Rocket size={34} />,
              },
              {
                num: '02',
                title: 'Request Plan',
                desc: 'Fill in your stats, fitness level, and goals. Submit your request to your coach.',
                icon: <ClipboardList size={34} />,
              },
              {
                num: '03',
                title: 'Coach Approves',
                desc: 'Your coach reviews and builds your fully custom workout + diet plan with video guides.',
                icon: <CheckCircle2 size={34} />,
              },
              {
                num: '04',
                title: 'Train & Win',
                desc: 'Follow your personalized plan, track progress, and watch your body transform.',
                icon: <Trophy size={34} />,
              },
            ].map((step, index) => (
              <div
                key={index}
                style={{
                  padding: '36px 28px',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '5rem',
                    fontWeight: 900,
                    color: 'rgba(0,212,255,0.08)',
                    lineHeight: 1,
                    marginBottom: '4px',
                    userSelect: 'none',
                  }}
                >
                  {step.num}
                </div>

                <div
                  style={{
                    marginBottom: '14px',
                    color: 'var(--neon)',
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  {step.icon}
                </div>

                <h3
                  style={{
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: 'var(--text)',
                    marginBottom: '10px',
                  }}
                >
                  {step.title}
                </h3>

                <p
                  style={{
                    color: 'var(--text-dim)',
                    fontSize: '0.85rem',
                    lineHeight: 1.7,
                  }}
                >
                  {step.desc}
                </p>

                {index < 3 && (
                  <div
                    style={{
                      position: 'absolute',
                      right: '-1px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'rgba(0,212,255,0.3)',
                      display: 'none',
                    }}
                    className="step-arrow"
                  >
                    <ArrowRight size={24} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          padding: '120px 24px',
          maxWidth: '1100px',
          margin: '0 auto',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '72px' }}>
          <div
            style={{
              color: 'var(--orange)',
              fontWeight: 700,
              fontSize: '0.78rem',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '14px',
            }}
          >
            PRICING
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              letterSpacing: '1px',
            }}
          >
            INVEST IN YOUR
            <br />
            <span style={{ color: 'var(--orange)' }}>TRANSFORMATION</span>
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
          }}
        >
          {plans.map((plan, index) => (
            <div
              key={index}
              onMouseEnter={() => setPlanHover(index)}
              onMouseLeave={() => setPlanHover(null)}
              style={{
                padding: '36px 32px',
                borderRadius: 'var(--radius-xl)',
                background:
                  planHover === index ? 'var(--surface2)' : 'var(--card)',
                border: `1px solid ${
                  planHover === index ? plan.color : 'var(--border-subtle)'
                }`,
                transition: 'var(--transition)',
                position: 'relative',
                overflow: 'hidden',
                transform: planHover === index ? 'translateY(-6px)' : 'none',
                boxShadow:
                  planHover === index
                    ? '0 20px 60px rgba(0,0,0,0.4)'
                    : 'none',
              }}
            >
              {plan.badge && (
                <div
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    background: plan.color,
                    color: 'var(--void)',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    letterSpacing: '1px',
                    padding: '4px 10px',
                    borderRadius: '50px',
                  }}
                >
                  {plan.badge}
                </div>
              )}

              <div
                style={{
                  color: plan.color,
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  marginBottom: '12px',
                }}
              >
                {plan.name}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px',
                  marginBottom: '28px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '3.5rem',
                    fontWeight: 900,
                    color: 'var(--text)',
                    lineHeight: 1,
                  }}
                >
                  ${plan.price}
                </span>

                <span
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.9rem',
                  }}
                >
                  {plan.period}
                </span>
              </div>

              <div
                style={{
                  height: '1px',
                  background: 'var(--border-subtle)',
                  marginBottom: '24px',
                }}
              />

              {plan.features.map((feature, featureIndex) => (
                <div
                  key={featureIndex}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '12px',
                    color: 'var(--text-dim)',
                    fontSize: '0.88rem',
                  }}
                >
                  <CheckCircle2 size={15} style={{ color: plan.color }} />
                  {feature}
                </div>
              ))}

              <Link
                to="/register"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  width: '100%',
                  marginTop: '28px',
                  padding: '13px',
                  borderRadius: '10px',
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  background: planHover === index ? plan.color : 'transparent',
                  color: planHover === index ? 'var(--void)' : plan.color,
                  border: `1px solid ${plan.color}`,
                  transition: 'var(--transition)',
                }}
              >
                Get Started
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section
        style={{
          padding: '100px 24px',
          textAlign: 'center',
          borderTop: '1px solid var(--border-subtle)',
          background:
            'radial-gradient(ellipse 60% 60% at 50% 0%, rgba(0,212,255,0.07) 0%, transparent 70%)',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: 'clamp(3rem, 8vw, 6rem)',
            letterSpacing: '1px',
            marginBottom: '20px',
          }}
        >
          READY TO
          <br />
          <span style={{ color: 'var(--electric)' }}>START?</span>
        </h2>

        <p
          style={{
            color: 'var(--text-dim)',
            marginBottom: '48px',
            fontSize: '1.05rem',
            lineHeight: 1.7,
          }}
        >
          Join 2,000+ members already training smarter with CoachIt.
        </p>

        <Link
          to="/register"
          style={{
            padding: '18px 56px',
            borderRadius: '12px',
            background: 'var(--electric)',
            color: 'var(--void)',
            fontWeight: 800,
            fontSize: '1.05rem',
            letterSpacing: '1px',
            boxShadow: '0 0 60px rgba(0,212,255,0.4)',
            transition: 'var(--transition)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
          onMouseEnter={event => {
            event.target.style.transform = 'translateY(-4px)';
            event.target.style.boxShadow = '0 0 80px rgba(0,212,255,0.6)';
          }}
          onMouseLeave={event => {
            event.target.style.transform = 'translateY(0)';
            event.target.style.boxShadow = '0 0 60px rgba(0,212,255,0.4)';
          }}
        >
          CREATE FREE ACCOUNT
          <ArrowRight size={19} />
        </Link>
      </section>

      <footer
        style={{
          padding: '40px 24px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          maxWidth: '1280px',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.4rem',
            letterSpacing: '2px',
            color: 'var(--text-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Zap size={22} style={{ color: 'var(--electric)' }} fill="currentColor" />
          COACH<span style={{ color: 'var(--electric)' }}>IT</span>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '28px',
            flexWrap: 'wrap',
          }}
        >
          {[
            ['/', 'Home'],
            ['/about', 'About'],
            ['/contact', 'Contact'],
            ['/login', 'Login'],
          ].map(([path, label]) => (
            <Link
              key={path}
              to={path}
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.85rem',
                fontWeight: 500,
                transition: 'var(--transition)',
              }}
              onMouseEnter={event => {
                event.target.style.color = 'var(--electric)';
              }}
              onMouseLeave={event => {
                event.target.style.color = 'var(--text-muted)';
              }}
            >
              {label}
            </Link>
          ))}
        </div>

        <div
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
          }}
        >
          © {new Date().getFullYear()} CoachIt
        </div>
      </footer>

      <style>{`
        @keyframes scrollBob {
          0%, 100% {
            transform: translateY(0);
            opacity: 1;
          }

          50% {
            transform: translateY(6px);
            opacity: 0.4;
          }
        }
      `}</style>
    </div>
  );
}