import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock3,
  Dumbbell,
  Salad,
  Inbox,
  X,
  LoaderCircle,
  UserRound,
  Mars,
  Venus,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

const levelColor = l =>
  l === 'advanced'
    ? 'var(--orange)'
    : l === 'intermediate'
      ? 'var(--electric)'
      : 'var(--neon)';

const iconStyle = {
  width: 16,
  height: 16,
  verticalAlign: 'middle',
  flexShrink: 0,
};

const SmallIconText = ({ icon, children, color }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      fontSize: '0.7rem',
      color,
      fontWeight: 600,
    }}
  >
    {icon}
    {children}
  </span>
);

export default function ClientRequests() {
  const { authFetch } = useAuth();
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [approveMsg, setApproveMsg] = useState('');
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    authFetch('/plan-requests')
      .then(data => {
        setRequests(data);
        const first = data.find(r => r.status === 'pending');
        if (first) setSelected(first);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pending = requests.filter(r => r.status === 'pending');
  const approved = requests.filter(r => r.status === 'approved');
  const shown = tab === 'pending' ? pending : approved;

  const handleApprove = async id => {
    setSaving(true);

    try {
      await authFetch(`/plan-requests/${id}/approve`, {
        method: 'PUT',
        body: JSON.stringify({ coachMessage: approveMsg || null }),
      });

      setRequests(prev =>
        prev.map(r =>
          r.id === id
            ? { ...r, status: 'approved', coach_message: approveMsg }
            : r
        )
      );

      if (selected?.id === id) {
        setSelected(prev => ({ ...prev, status: 'approved' }));
      }

      setApproveMsg('');
    } catch (err) {
      console.error(err);
    }

    setSaving(false);
  };

  const handleDecline = async id => {
    setSaving(true);

    try {
      await authFetch(`/plan-requests/${id}/decline`, {
        method: 'PUT',
        body: JSON.stringify({ coachMessage: null }),
      });

      setRequests(prev => prev.filter(r => r.id !== id));

      if (selected?.id === id) {
        setSelected(null);
      }
    } catch (err) {
      console.error(err);
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <DashLayout>
        <div
          style={{
            padding: '80px',
            textAlign: 'center',
            color: 'var(--electric)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
          }}
        >
          <LoaderCircle
            size={20}
            style={{ animation: 'spin 1s linear infinite' }}
          />
          Loading requests...
          <style>{`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </DashLayout>
    );
  }

  return (
    <DashLayout>
      <div style={{ padding: '36px 32px' }}>
        <div style={{ marginBottom: '28px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2rem,4vw,2.8rem)',
              letterSpacing: '1px',
              marginBottom: '4px',
            }}
          >
            CLIENT <span style={{ color: 'var(--electric)' }}>REQUESTS</span>
          </h1>

          <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
            {pending.length > 0 ? (
              <>
                <span style={{ color: 'var(--warning)', fontWeight: 700 }}>
                  {pending.length} pending
                </span>{' '}
                request{pending.length > 1 ? 's' : ''} awaiting review
              </>
            ) : (
              'All requests handled'
            )}
          </p>
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '24px',
            gap: '4px',
          }}
        >
          {[
            {
              key: 'pending',
              icon: <Clock3 size={15} />,
              label: `Pending (${pending.length})`,
            },
            {
              key: 'approved',
              icon: <CheckCircle2 size={15} />,
              label: `Approved (${approved.length})`,
            },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: '9px 18px',
                borderRadius: '9px',
                border: 'none',
                cursor: 'pointer',
                background:
                  tab === t.key
                    ? t.key === 'pending'
                      ? 'var(--warning)'
                      : 'var(--success)'
                    : 'transparent',
                color: tab === t.key ? 'var(--void)' : 'var(--text-dim)',
                fontWeight: tab === t.key ? 800 : 500,
                fontSize: '0.85rem',
                transition: 'var(--transition)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '340px 1fr',
            gap: '16px',
          }}
          className="req-grid"
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '680px',
            }}
          >
            <div
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid var(--border-subtle)',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                letterSpacing: '2px',
                textTransform: 'uppercase',
              }}
            >
              {shown.length} REQUEST{shown.length !== 1 ? 'S' : ''}
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              {shown.length === 0 && (
                <div
                  style={{
                    padding: '40px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.88rem',
                  }}
                >
                  <CheckCircle2
                    size={34}
                    style={{ marginBottom: '8px', color: 'var(--success)' }}
                  />
                  <div>
                    {tab === 'pending'
                      ? 'No pending requests'
                      : 'No approved requests yet'}
                  </div>
                </div>
              )}

              {shown.map(req => (
                <button
                  key={req.id}
                  onClick={() => setSelected(req)}
                  style={{
                    width: '100%',
                    padding: '16px 18px',
                    background:
                      selected?.id === req.id
                        ? 'rgba(0,212,255,0.08)'
                        : 'transparent',
                    border: 'none',
                    borderBottom: '1px solid var(--border-subtle)',
                    borderLeft: `3px solid ${
                      selected?.id === req.id ? 'var(--electric)' : 'transparent'
                    }`,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => {
                    if (selected?.id !== req.id) {
                      e.currentTarget.style.background =
                        'rgba(255,255,255,0.02)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (selected?.id !== req.id) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: `linear-gradient(135deg, ${levelColor(
                          req.level
                        )}, #005580)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        color: 'var(--void)',
                        flexShrink: 0,
                      }}
                    >
                      {(req.full_name || '?')
                        .split(' ')
                        .map(n => n[0])
                        .join('')}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          color: 'var(--text)',
                          marginBottom: '3px',
                        }}
                      >
                        {req.full_name}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          marginBottom: '4px',
                          flexWrap: 'wrap',
                        }}
                      >
                        {req.wants_workout && (
                          <SmallIconText
                            color="var(--electric)"
                            icon={<Dumbbell size={14} />}
                          >
                            Workout
                          </SmallIconText>
                        )}

                        {req.wants_diet && (
                          <SmallIconText
                            color="var(--neon)"
                            icon={<Salad size={14} />}
                          >
                            Diet
                          </SmallIconText>
                        )}
                      </div>

                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {new Date(req.submitted_at).toLocaleString()}
                      </div>
                    </div>

                    {req.status === 'pending' && (
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: 'var(--warning)',
                          flexShrink: 0,
                          marginTop: '4px',
                        }}
                      />
                    )}

                    {req.status === 'approved' && (
                      <CheckCircle2
                        size={17}
                        style={{ color: 'var(--success)', flexShrink: 0 }}
                      />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {selected ? (
              <>
                <div
                  style={{
                    padding: '22px 26px',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                    }}
                  >
                    <div
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '13px',
                        background: `linear-gradient(135deg, ${levelColor(
                          selected.level
                        )}, #005580)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.3rem',
                        fontWeight: 900,
                        color: 'var(--void)',
                      }}
                    >
                      {(selected.full_name || '?')
                        .split(' ')
                        .map(n => n[0])
                        .join('')}
                    </div>

                    <div>
                      <h2
                        style={{
                          fontWeight: 800,
                          fontSize: '1.05rem',
                          color: 'var(--text)',
                          marginBottom: '4px',
                        }}
                      >
                        {selected.full_name}
                      </h2>

                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {selected.email}
                      </div>
                    </div>
                  </div>

                  <span
                    style={{
                      background:
                        selected.status === 'approved'
                          ? 'rgba(0,229,160,0.1)'
                          : 'rgba(255,183,3,0.1)',
                      border: `1px solid ${
                        selected.status === 'approved'
                          ? 'rgba(0,229,160,0.3)'
                          : 'rgba(255,183,3,0.3)'
                      }`,
                      borderRadius: '50px',
                      padding: '5px 14px',
                      fontSize: '0.75rem',
                      color:
                        selected.status === 'approved'
                          ? 'var(--success)'
                          : 'var(--warning)',
                      fontWeight: 700,
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {selected.status}
                  </span>
                </div>

                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '24px 26px',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                      gap: '10px',
                      marginBottom: '20px',
                    }}
                  >
                    {[
                      ['Age', selected.age ? selected.age + ' yrs' : '—', null],
                      [
                        'Weight',
                        selected.weight_kg ? selected.weight_kg + ' kg' : '—',
                        null,
                      ],
                      [
                        'Height',
                        selected.height_cm ? selected.height_cm + ' cm' : '—',
                        null,
                      ],
                      [
                        'Gender',
                        selected.gender
                          ? selected.gender === 'male'
                            ? 'Male'
                            : 'Female'
                          : '—',
                        selected.gender === 'male' ? (
                          <Mars size={15} />
                        ) : selected.gender === 'female' ? (
                          <Venus size={15} />
                        ) : (
                          <UserRound size={15} />
                        ),
                      ],
                    ].map(([l, v, icon]) => (
                      <div
                        key={l}
                        style={{
                          background: 'rgba(255,255,255,0.03)',
                          borderRadius: '10px',
                          padding: '12px',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.68rem',
                            color: 'var(--text-muted)',
                            fontWeight: 700,
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            marginBottom: '4px',
                          }}
                        >
                          {l}
                        </div>

                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.92rem',
                            color: 'var(--text)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          {icon}
                          {v}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: '10px',
                      marginBottom: '20px',
                      flexWrap: 'wrap',
                    }}
                  >
                    {selected.level && (
                      <span
                        style={{
                          background: levelColor(selected.level) + '18',
                          border: `1px solid ${levelColor(selected.level)}44`,
                          borderRadius: '8px',
                          padding: '6px 14px',
                          fontSize: '0.78rem',
                          color: levelColor(selected.level),
                          fontWeight: 700,
                          textTransform: 'capitalize',
                        }}
                      >
                        {selected.level}
                      </span>
                    )}

                    {selected.wants_workout && (
                      <span
                        style={{
                          background: 'rgba(0,212,255,0.08)',
                          border: '1px solid rgba(0,212,255,0.2)',
                          borderRadius: '8px',
                          padding: '6px 14px',
                          fontSize: '0.78rem',
                          color: 'var(--electric)',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Dumbbell size={15} />
                        Workout Plan
                      </span>
                    )}

                    {selected.wants_diet && (
                      <span
                        style={{
                          background: 'rgba(57,255,20,0.07)',
                          border: '1px solid rgba(57,255,20,0.2)',
                          borderRadius: '8px',
                          padding: '6px 14px',
                          fontSize: '0.78rem',
                          color: 'var(--neon)',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Salad size={15} />
                        Diet Plan
                      </span>
                    )}
                  </div>

                  {selected.notes && (
                    <div
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '10px',
                        padding: '14px 16px',
                        marginBottom: '20px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: 'var(--text-muted)',
                          letterSpacing: '1px',
                          textTransform: 'uppercase',
                          marginBottom: '8px',
                        }}
                      >
                        CLIENT NOTES
                      </div>

                      <p
                        style={{
                          color: 'var(--text-dim)',
                          fontSize: '0.88rem',
                          lineHeight: 1.75,
                        }}
                      >
                        {selected.notes}
                      </p>
                    </div>
                  )}

                  {selected.status === 'pending' && (
                    <>
                      <div style={{ marginBottom: '16px' }}>
                        <div
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: 'var(--text-muted)',
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            marginBottom: '8px',
                          }}
                        >
                          MESSAGE TO CLIENT (optional)
                        </div>

                        <textarea
                          value={approveMsg}
                          onChange={e => setApproveMsg(e.target.value)}
                          placeholder="e.g. Welcome! Your plan will be ready in 24 hours."
                          style={{
                            width: '100%',
                            padding: '13px 16px',
                            borderRadius: '10px',
                            boxSizing: 'border-box',
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(0,212,255,0.12)',
                            color: 'var(--text)',
                            fontSize: '0.88rem',
                            outline: 'none',
                            minHeight: '90px',
                            resize: 'vertical',
                            transition: 'var(--transition)',
                          }}
                          onFocus={e => {
                            e.target.style.borderColor = 'var(--electric)';
                          }}
                          onBlur={e => {
                            e.target.style.borderColor =
                              'rgba(0,212,255,0.12)';
                          }}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => handleApprove(selected.id)}
                          disabled={saving}
                          style={{
                            flex: 1,
                            padding: '13px',
                            borderRadius: '10px',
                            border: 'none',
                            cursor: saving ? 'not-allowed' : 'pointer',
                            background: 'var(--success)',
                            color: 'var(--void)',
                            fontWeight: 800,
                            fontSize: '0.9rem',
                            boxShadow: '0 0 20px rgba(0,229,160,0.25)',
                            transition: 'var(--transition)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                          }}
                        >
                          {saving ? (
                            <LoaderCircle
                              size={17}
                              style={{ animation: 'spin 1s linear infinite' }}
                            />
                          ) : (
                            <CheckCircle2 size={17} />
                          )}
                          {saving ? 'Saving...' : 'Approve Request'}
                        </button>

                        <button
                          onClick={() => handleDecline(selected.id)}
                          disabled={saving}
                          style={{
                            padding: '13px 18px',
                            borderRadius: '10px',
                            border: '1px solid rgba(255,71,87,0.25)',
                            background: 'transparent',
                            color: 'var(--danger)',
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            cursor: saving ? 'not-allowed' : 'pointer',
                            transition: 'var(--transition)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '7px',
                          }}
                          onMouseEnter={e => {
                            e.target.style.background =
                              'rgba(255,71,87,0.08)';
                          }}
                          onMouseLeave={e => {
                            e.target.style.background = 'transparent';
                          }}
                        >
                          <X size={17} />
                          Decline
                        </button>
                      </div>
                    </>
                  )}

                  {selected.status === 'approved' && (
                    <div
                      style={{
                        background: 'rgba(0,229,160,0.07)',
                        border: '1px solid rgba(0,229,160,0.2)',
                        borderRadius: '10px',
                        padding: '14px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <CheckCircle2
                        size={21}
                        style={{ color: 'var(--success)', flexShrink: 0 }}
                      />
                      <span
                        style={{
                          color: 'var(--success)',
                          fontWeight: 600,
                          fontSize: '0.88rem',
                        }}
                      >
                        Request approved. Go to My Clients to assign their plan.
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: '12px',
                  color: 'var(--text-muted)',
                }}
              >
                <Inbox size={48} />
                <span style={{ fontSize: '0.9rem' }}>
                  Select a request to review
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        textarea::placeholder {
          color: rgba(232,244,248,0.16);
        }

        @media(max-width:800px) {
          .req-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </DashLayout>
  );
}