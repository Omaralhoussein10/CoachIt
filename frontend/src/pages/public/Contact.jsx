import React, { useState } from 'react';
import {
  MessageCircle,
  Mail,
  Smartphone,
  MapPin,
  Zap,
  ChevronDown,
} from 'lucide-react';

import { PublicNav } from '../../components/Navbar';

const FAQS = [
  {
    q: 'How quickly will I receive my plan after requesting?',
    a: "Your coach reviews your request and typically delivers your plan within 24 hours. You'll receive a message notification as soon as it's ready.",
  },
  {
    q: 'Can I request changes to my plan?',
    a: 'Absolutely. Use the Messages tab to communicate with your coach. Plans are updated based on your feedback and progress.',
  },
  {
    q: 'Do I need gym equipment?',
    a: 'When submitting your request, indicate your available equipment. Coaches build plans around your setup — home, gym, or outdoors.',
  },
  {
    q: 'How do I become a coach on CoachIt?',
    a: 'Register as a coach and our team will review your credentials. Certified trainers are approved within 48 hours.',
  },
  {
    q: 'Is my data secure?',
    a: 'Yes. CoachIt uses encrypted data storage. Your information is never sold and only visible to your assigned coach.',
  },
];

const contactCards = [
  {
    icon: <Mail size={26} />,
    title: 'Email Us',
    val: 'hello@coachit.com',
    desc: 'For general inquiries',
  },
  {
    icon: <Smartphone size={26} />,
    title: 'WhatsApp',
    val: '+961 81 126 743',
    desc: 'Quick support M–F 9am–6pm',
  },
  {
    icon: <MapPin size={26} />,
    title: 'Based In',
    val: 'Beirut, Lebanon',
    desc: 'Serving clients worldwide',
  },
  {
    icon: <Zap size={26} />,
    title: 'Response Time',
    val: '< 2 hours',
    desc: 'During business hours',
  },
];

export default function Contact() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div
      style={{
        background: 'var(--void)',
        fontFamily: 'var(--font-body)',
        minHeight: '100vh',
      }}
    >
      <PublicNav />

      <section
        style={{
          padding: '130px 24px 80px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage:
              'radial-gradient(ellipse 60% 80% at 50% 0%, black 40%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 60% 80% at 50% 0%, black 40%, transparent 100%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0,212,255,0.08)',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: '50px',
              padding: '5px 16px',
              marginBottom: '24px',
            }}
          >
            <MessageCircle size={15} style={{ color: 'var(--electric)' }} />

            <span
              style={{
                fontSize: '0.78rem',
                color: 'var(--text-dim)',
                fontWeight: 500,
              }}
            >
              Avg. reply time: under 2 hours
            </span>
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(3rem,9vw,7rem)',
              lineHeight: 0.95,
              letterSpacing: '-1px',
              marginBottom: '20px',
            }}
          >
            LET&apos;S <span style={{ color: 'var(--electric)' }}>TALK</span>
          </h1>

          <p
            style={{
              color: 'var(--text-dim)',
              fontSize: '1rem',
              maxWidth: '480px',
              margin: '0 auto',
              lineHeight: 1.8,
            }}
          >
            Have a question, feedback, or want to become a coach? Reach out
            directly — we&apos;d love to hear from you.
          </p>
        </div>
      </section>

      <section
        style={{
          padding: '0 24px 100px',
          maxWidth: '900px',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
            marginBottom: '64px',
          }}
        >
          {contactCards.map((card, index) => (
            <div
              key={index}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '22px 20px',
                transition: 'var(--transition)',
              }}
              onMouseEnter={event => {
                event.currentTarget.style.borderColor =
                  'rgba(0,212,255,0.25)';
                event.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={event => {
                event.currentTarget.style.borderColor = 'var(--border-subtle)';
                event.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div
                style={{
                  marginBottom: '12px',
                  color: 'var(--electric)',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {card.icon}
              </div>

              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                {card.title}
              </div>

              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  color: 'var(--electric)',
                  marginBottom: '3px',
                }}
              >
                {card.val}
              </div>

              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                }}
              >
                {card.desc}
              </div>
            </div>
          ))}
        </div>

        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          <div
            style={{
              color: 'var(--electric)',
              fontWeight: 700,
              fontSize: '0.75rem',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '14px',
            }}
          >
            FAQ
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(1.8rem,3vw,2.5rem)',
              letterSpacing: '1px',
              marginBottom: '28px',
            }}
          >
            QUICK <span style={{ color: 'var(--electric)' }}>ANSWERS</span>
          </h2>

          {FAQS.map((faq, index) => (
            <div
              key={index}
              style={{
                background: 'var(--surface)',
                border: `1px solid ${
                  openFaq === index
                    ? 'rgba(0,212,255,0.25)'
                    : 'var(--border-subtle)'
                }`,
                borderRadius: '12px',
                marginBottom: '10px',
                overflow: 'hidden',
                transition: 'var(--transition)',
              }}
            >
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  textAlign: 'left',
                }}
              >
                <span
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: openFaq === index ? 'var(--electric)' : 'var(--text)',
                    lineHeight: 1.4,
                  }}
                >
                  {faq.q}
                </span>

                <ChevronDown
                  size={18}
                  style={{
                    color: 'var(--electric)',
                    transform:
                      openFaq === index ? 'rotate(180deg)' : 'rotate(0)',
                    transition: 'var(--transition)',
                    flexShrink: 0,
                  }}
                />
              </button>

              {openFaq === index && (
                <div style={{ padding: '0 20px 16px' }}>
                  <div
                    style={{
                      height: '1px',
                      background: 'var(--border-subtle)',
                      marginBottom: '14px',
                    }}
                  />

                  <p
                    style={{
                      color: 'var(--text-dim)',
                      fontSize: '0.85rem',
                      lineHeight: 1.8,
                    }}
                  >
                    {faq.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          padding: '32px 24px',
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
            fontSize: '1.3rem',
            letterSpacing: '2px',
            color: 'var(--text-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Zap size={21} style={{ color: 'var(--electric)' }} fill="currentColor" />
          COACH<span style={{ color: 'var(--electric)' }}>IT</span>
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
    </div>
  );
}