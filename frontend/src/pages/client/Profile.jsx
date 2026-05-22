import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Pencil,
  UserRound,
  Dumbbell,
  Save,
  X,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { DashLayout } from '../../components/Navbar';

function LB({ children }) {
  return (
    <label
      style={{
        display: 'block',
        fontSize: '0.7rem',
        fontWeight: 700,
        color: 'var(--text-muted)',
        letterSpacing: '1px',
        textTransform: 'uppercase',
        marginBottom: '6px',
      }}
    >
      {children}
    </label>
  );
}

function Section({ title, icon, children }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px 26px',
        marginBottom: '16px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '22px',
          paddingBottom: '14px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <span
          style={{
            color: 'var(--electric)',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          {icon}
        </span>

        <span
          style={{
            fontWeight: 700,
            fontSize: '0.78rem',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: 'var(--text-dim)',
          }}
        >
          {title}
        </span>
      </div>

      {children}
    </div>
  );
}

export default function ClientProfile() {
  const { user, authFetch, updateUser } = useAuth();

  const scrollRef = useRef(0);

  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    age: user?.profile?.age || '',
    weight: user?.profile?.weightKg || '',
    height: user?.profile?.heightCm || '',
    gender: user?.profile?.gender || '',
    level: user?.profile?.level || '',
    goal: user?.profile?.goal || '',
    bio: user?.profile?.bio || '',
  });

  useEffect(() => {
    let mounted = true;

    authFetch('/client-profile')
      .then(profile => {
        if (!mounted || !profile) return;

        setForm(prev => ({
          ...prev,
          firstName: profile.first_name || profile.firstName || prev.firstName,
          lastName: profile.last_name || profile.lastName || prev.lastName,
          email: profile.email || prev.email,
          phone: profile.phone || prev.phone,
          age: profile.age ?? '',
          weight: profile.weight_kg ?? '',
          height: profile.height_cm ?? '',
          gender: profile.gender || '',
          level: profile.level || '',
          goal: profile.goal || '',
          bio: profile.bio || '',
        }));
      })
      .catch(console.error);

    return () => {
      mounted = false;
    };
  }, [authFetch]);

  const set = key => event => {
    const value = event.target.value;

    setForm(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setLoading(true);

    try {
      await authFetch('/client-profile', {
        method: 'PUT',
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone || null,
          age: form.age ? parseInt(form.age, 10) : null,
          weightKg: form.weight ? parseFloat(form.weight) : null,
          heightCm: form.height ? parseFloat(form.height) : null,
          gender: form.gender || null,
          level: form.level || null,
          goal: form.goal || null,
          bio: form.bio || null,
        }),
      });

      updateUser({
        firstName: form.firstName,
        lastName: form.lastName,
        name: `${form.firstName} ${form.lastName}`,
        phone: form.phone,
      });

      setSaved(true);
      setEditing(false);

      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (editable = true) => ({
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    boxSizing: 'border-box',
    background:
      editing && editable
        ? 'rgba(255,255,255,0.05)'
        : 'rgba(255,255,255,0.02)',
    border: `1px solid ${
      editing && editable
        ? 'rgba(0,212,255,0.2)'
        : 'rgba(255,255,255,0.06)'
    }`,
    color: 'var(--text)',
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'var(--transition)',
    cursor: editing && editable ? 'text' : 'default',
  });

  const iFocus = event => {
    if (editing) {
      event.target.style.borderColor = 'var(--electric)';
      event.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.08)';
    }
  };

  const iBlur = event => {
    event.target.style.borderColor = editing
      ? 'rgba(0,212,255,0.2)'
      : 'rgba(255,255,255,0.06)';
    event.target.style.boxShadow = 'none';
  };

  return (
    <DashLayout>
      <div
        style={{
          padding: '36px 32px',
          maxWidth: '720px',
        }}
      >
        <div
          style={{
            marginBottom: '28px',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: 'clamp(2rem,4vw,2.8rem)',
                letterSpacing: '1px',
                marginBottom: '4px',
              }}
            >
              MY <span style={{ color: 'var(--electric)' }}>PROFILE</span>
            </h1>

            <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
              Manage your personal information
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {saved && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  background: 'rgba(0,229,160,0.1)',
                  border: '1px solid rgba(0,229,160,0.25)',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  color: 'var(--success)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={16} />
                Saved!
              </div>
            )}

            {editing ? (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '9px',
                    border: '1px solid var(--border)',
                    background: 'transparent',
                    color: 'var(--text-dim)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                  }}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={loading}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '9px',
                    border: 'none',
                    background: 'var(--electric)',
                    color: 'var(--void)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: 'var(--glow-sm)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  <Save size={16} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  scrollRef.current = window.scrollY;
                  setEditing(true);
                  setTimeout(
                    () =>
                      window.scrollTo({
                        top: scrollRef.current,
                        behavior: 'instant',
                      }),
                    0
                  );
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: '9px',
                  border: '1px solid var(--border-bright)',
                  background: 'var(--electric-dim)',
                  color: 'var(--electric)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px 26px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
          }}
        >
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, var(--electric), #0099CC)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '2rem',
              fontWeight: 900,
              color: 'var(--void)',
              boxShadow: 'var(--glow-md)',
              flexShrink: 0,
            }}
          >
            {form.firstName?.[0]?.toUpperCase()}
            {form.lastName?.[0]?.toUpperCase()}
          </div>

          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.4rem',
                fontWeight: 900,
                letterSpacing: '1px',
                marginBottom: '4px',
              }}
            >
              {form.firstName} {form.lastName}
            </div>

            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--electric)',
                fontWeight: 700,
              }}
            >
              CLIENT
            </div>
          </div>
        </div>

        <Section title="Personal Details" icon={<UserRound size={18} />}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <LB>First Name</LB>
              <input
                style={inputStyle()}
                type="text"
                value={form.firstName}
                onChange={set('firstName')}
                readOnly={!editing}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>

            <div>
              <LB>Last Name</LB>
              <input
                style={inputStyle()}
                type="text"
                value={form.lastName}
                onChange={set('lastName')}
                readOnly={!editing}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <LB>Email</LB>
            <input
              style={inputStyle(false)}
              type="email"
              value={form.email}
              readOnly
            />
          </div>

          <div>
            <LB>Phone</LB>
            <input
              style={inputStyle()}
              type="tel"
              value={form.phone}
              onChange={set('phone')}
              readOnly={!editing}
              onFocus={iFocus}
              onBlur={iBlur}
            />
          </div>
        </Section>

        <Section title="Fitness Profile" icon={<Dumbbell size={18} />}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3,1fr)',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div>
              <LB>Age</LB>
              <input
                style={inputStyle()}
                type="number"
                value={form.age}
                onChange={set('age')}
                readOnly={!editing}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>

            <div>
              <LB>Weight (kg)</LB>
              <input
                style={inputStyle()}
                type="number"
                value={form.weight}
                onChange={set('weight')}
                readOnly={!editing}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>

            <div>
              <LB>Height (cm)</LB>
              <input
                style={inputStyle()}
                type="number"
                value={form.height}
                onChange={set('height')}
                readOnly={!editing}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <LB>Goal</LB>
            <input
              style={inputStyle()}
              type="text"
              placeholder="e.g. Fat loss & muscle toning"
              value={form.goal}
              onChange={set('goal')}
              readOnly={!editing}
              onFocus={iFocus}
              onBlur={iBlur}
            />
          </div>

          <div>
            <LB>Bio</LB>
            <textarea
              style={{
                ...inputStyle(),
                minHeight: '80px',
                resize: 'vertical',
              }}
              value={form.bio}
              onChange={set('bio')}
              readOnly={!editing}
              onFocus={iFocus}
              onBlur={iBlur}
            />
          </div>
        </Section>
      </div>
    </DashLayout>
  );
}
