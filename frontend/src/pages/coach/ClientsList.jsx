import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  Dumbbell,
  Salad,
  Ban,
  Rocket,
  LoaderCircle,
  ArrowRight,
  X,
  CheckCircle2,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

const levelColor = l =>
  l === 'advanced'
    ? 'var(--orange)'
    : l === 'intermediate'
      ? 'var(--electric)'
      : 'var(--neon)';

const levelBg = l =>
  l === 'advanced'
    ? 'rgba(255,107,53,0.1)'
    : l === 'intermediate'
      ? 'rgba(0,212,255,0.1)'
      : 'rgba(57,255,20,0.08)';

const prettyLevel = level => {
  if (!level) return '—';
  return String(level).charAt(0).toUpperCase() + String(level).slice(1);
};

function ProgressRing({ pct }) {
  const r = 18;
  const c = 2 * Math.PI * r;

  return (
    <svg width="44" height="44" viewBox="0 0 44 44" style={{ transform: 'rotate(-90deg)' }}>
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="3"
      />

      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke="var(--electric)"
        strokeWidth="3"
        strokeDasharray={c}
        strokeDashoffset={c - (c * (pct || 0)) / 100}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />

      <text
        x="22"
        y="26"
        textAnchor="middle"
        fill="var(--electric)"
        fontSize="9"
        fontWeight="800"
        style={{
          transform: 'rotate(90deg) translateX(-22px) translateY(-44px)',
          fontFamily: 'var(--font-body)',
        }}
      >
        {pct || 0}%
      </text>
    </svg>
  );
}

export default function CoachClients() {
  const navigate = useNavigate();
  const { authFetch } = useAuth();

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('grid');
  const [disableModal, setDisableModal] = useState(null);
  const [upgradeModal, setUpgradeModal] = useState(null);
  const [upgrading, setUpgrading] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = message => {
    setToast(message);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    async function loadClients() {
      try {
        const [clientData, progressData] = await Promise.all([
          authFetch('/clients'),
          authFetch('/plan-completions/coach-summary').catch(err => {
            console.error('Failed to load coach progress:', err);
            return [];
          }),
        ]);

        const progressMap = new Map(
          (progressData || []).map(item => [Number(item.clientId), item])
        );

        setClients((clientData || []).map(client => {
          const progress = progressMap.get(Number(client.id));
          const currentLevel = progress?.currentLevel || client.level || 'beginner';

          return {
            ...client,
            level: currentLevel,
            progress: progress?.progress ?? client.progress ?? 0,
            todayProgress: progress?.progress ?? client.progress ?? 0,
            workoutProgress: progress?.workoutProgress ?? 0,
            dietProgress: progress?.dietProgress ?? 0,
            workoutDone: progress?.workoutDone ?? 0,
            workoutTotal: progress?.workoutTotal ?? 0,
            dietDone: progress?.dietDone ?? 0,
            dietTotal: progress?.dietTotal ?? 0,
            doneItems: progress?.doneItems ?? 0,
            totalItems: progress?.totalItems ?? 0,
            progress30Days: progress?.progress30Days ?? 0,
            readyToUpgrade: !!progress?.readyToUpgrade,
            nextLevel: progress?.nextLevel || null,
            requiredProgress: progress?.requiredProgress || null,
            minimumDoneItems: progress?.minimumDoneItems || null,
          };
        }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadClients();
  }, []);

  const filtered = clients.filter(c => {
    const q = search.toLowerCase();
    const matchSearch =
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q);

    const matchFilter = filter === 'all' || c.level === filter;

    return matchSearch && matchFilter;
  });

  const handleDisable = async id => {
    try {
      await authFetch(`/clients/${id}/disable`, {
        method: 'PUT',
        body: JSON.stringify({ reason: 'Disabled by coach' }),
      });

      setClients(prev => prev.filter(c => c.id !== id));
      showToast('Account disabled. Check Disabled Accounts page.');
    } catch (err) {
      console.error(err);
    }

    setDisableModal(null);
  };

  const handleUpgrade = async () => {
    if (!upgradeModal) return;

    setUpgrading(true);

    try {
      const result = await authFetch(
        `/plan-completions/level-summary/${upgradeModal.id}/upgrade`,
        { method: 'PUT' }
      );

      setClients(prev =>
        prev.map(client => {
          if (Number(client.id) !== Number(upgradeModal.id)) return client;

          return {
            ...client,
            level: result.newLevel,
            currentLevel: result.newLevel,
            nextLevel: result.summary?.nextLevel || null,
            readyToUpgrade: false,
            progress30Days: result.summary?.progress30Days ?? client.progress30Days,
          };
        })
      );

      showToast(`${upgradeModal.name} upgraded to ${prettyLevel(result.newLevel)}.`);
      setUpgradeModal(null);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Upgrade failed.');
    } finally {
      setUpgrading(false);
    }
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
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            fontWeight: 700,
          }}
        >
          <LoaderCircle size={22} style={{ animation: 'spin 1s linear infinite' }} />
          Loading clients...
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
        {toast && (
          <div
            style={{
              position: 'fixed',
              top: '24px',
              right: '24px',
              zIndex: 999,
              background: 'var(--surface2)',
              border: '1px solid rgba(0,212,255,0.3)',
              borderRadius: '12px',
              padding: '14px 20px',
              color: 'var(--electric)',
              fontSize: '0.88rem',
              fontWeight: 600,
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              animation: 'fadeIn 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={18} />
            {toast}
          </div>
        )}

        <div
          style={{
            marginBottom: '32px',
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
              MY <span style={{ color: 'var(--electric)' }}>CLIENTS</span>
            </h1>

            <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
              {clients.length} active members under your coaching
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              { label: 'Total', val: clients.length, color: 'var(--electric)' },
              {
                label: 'Advanced',
                val: clients.filter(c => c.level === 'advanced').length,
                color: 'var(--orange)',
              },
              {
                label: 'Ready',
                val: clients.filter(c => c.readyToUpgrade).length,
                color: 'var(--neon)',
              },
              {
                label: 'Beginners',
                val: clients.filter(c => c.level === 'beginner').length,
                color: 'var(--neon)',
              },
            ].map((s, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.4rem',
                    fontWeight: 900,
                    color: s.color,
                    lineHeight: 1,
                  }}
                >
                  {s.val}
                </div>

                <div
                  style={{
                    fontSize: '0.68rem',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    marginTop: '2px',
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            marginBottom: '24px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search clients..."
              style={{
                width: '100%',
                padding: '11px 14px 11px 38px',
                borderRadius: '10px',
                boxSizing: 'border-box',
                background: 'var(--surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text)',
                fontSize: '0.88rem',
                outline: 'none',
                transition: 'var(--transition)',
              }}
              onFocus={e => {
                e.target.style.borderColor = 'var(--electric)';
                e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.08)';
              }}
              onBlur={e => {
                e.target.style.borderColor = 'var(--border-subtle)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '3px',
              gap: '3px',
            }}
          >
            {['all', 'beginner', 'intermediate', 'advanced'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '7px',
                  border: 'none',
                  cursor: 'pointer',
                  background: filter === f ? 'var(--electric)' : 'transparent',
                  color: filter === f ? 'var(--void)' : 'var(--text-muted)',
                  fontWeight: filter === f ? 700 : 500,
                  fontSize: '0.78rem',
                  textTransform: 'capitalize',
                  transition: 'var(--transition)',
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '3px',
              gap: '3px',
            }}
          >
            {[
              ['grid', <LayoutGrid size={17} />],
              ['list', <List size={17} />],
            ].map(([v, icon]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  cursor: 'pointer',
                  background: view === v ? 'var(--electric)' : 'transparent',
                  color: view === v ? 'var(--void)' : 'var(--text-muted)',
                  transition: 'var(--transition)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        {view === 'grid' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '16px',
            }}
          >
            {filtered.map(client => (
              <div
                key={client.id}
                style={{
                  background: 'var(--surface)',
                  border: client.readyToUpgrade
                    ? '1px solid rgba(57,255,20,0.35)'
                    : '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '24px',
                  transition: 'var(--transition)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = client.readyToUpgrade
                    ? 'rgba(57,255,20,0.55)'
                    : 'rgba(0,212,255,0.25)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow =
                    '0 12px 40px rgba(0,0,0,0.3)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = client.readyToUpgrade
                    ? 'rgba(57,255,20,0.35)'
                    : 'var(--border-subtle)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        flexShrink: 0,
                        background: `linear-gradient(135deg, ${levelColor(client.level)}, #0066AA)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.2rem',
                        fontWeight: 900,
                        color: 'var(--void)',
                      }}
                    >
                      {client.name.split(' ').map(n => n[0]).join('')}
                    </div>

                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: 'var(--text)',
                          marginBottom: '3px',
                        }}
                      >
                        {client.name}
                      </div>

                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {client.email}
                      </div>
                    </div>
                  </div>

                  <ProgressRing pct={client.todayProgress || client.progress || 0} />
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  {client.level && (
                    <span
                      style={{
                        background: levelBg(client.level),
                        borderRadius: '6px',
                        padding: '3px 10px',
                        fontSize: '0.72rem',
                        color: levelColor(client.level),
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {client.level}
                    </span>
                  )}

                  {client.readyToUpgrade && client.nextLevel && (
                    <span
                      style={{
                        background: 'rgba(57,255,20,0.1)',
                        border: '1px solid rgba(57,255,20,0.28)',
                        borderRadius: '6px',
                        padding: '3px 10px',
                        fontSize: '0.72rem',
                        color: 'var(--neon)',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                      }}
                    >
                      Ready for {prettyLevel(client.nextLevel)}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3,1fr)',
                    gap: '8px',
                    marginBottom: '14px',
                  }}
                >
                  {[
                    ['Age', client.age || '—'],
                    ['Weight', client.weight ? client.weight + 'kg' : '—'],
                    ['Height', client.height ? client.height + 'cm' : '—'],
                  ].map(([l, v]) => (
                    <div
                      key={l}
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        borderRadius: '8px',
                        padding: '8px',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text)' }}>
                        {v}
                      </div>

                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {l}
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    background: 'rgba(0,212,255,0.035)',
                    border: '1px solid rgba(0,212,255,0.12)',
                    borderRadius: '10px',
                    padding: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase' }}>
                      Today progress
                    </span>

                    <span style={{ color: 'var(--electric)', fontWeight: 900, fontSize: '0.9rem' }}>
                      {client.todayProgress || client.progress || 0}%
                    </span>
                  </div>

                  <div
                    style={{
                      height: '5px',
                      background: 'rgba(255,255,255,0.08)',
                      borderRadius: '999px',
                      overflow: 'hidden',
                      marginBottom: '10px',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${client.todayProgress || client.progress || 0}%`,
                        background: 'var(--electric)',
                        borderRadius: '999px',
                        transition: 'width 0.8s ease',
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.025)', borderRadius: '8px', padding: '8px' }}>
                      <div
                        style={{
                          fontWeight: 900,
                          color: 'var(--text)',
                          fontSize: '0.9rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Dumbbell size={15} />
                        {client.workoutDone || 0}/{client.workoutTotal || 0}
                      </div>

                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>
                        Workout done
                      </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.025)', borderRadius: '8px', padding: '8px' }}>
                      <div
                        style={{
                          fontWeight: 900,
                          color: 'var(--text)',
                          fontSize: '0.9rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Salad size={15} />
                        {client.dietDone || 0}/{client.dietTotal || 0}
                      </div>

                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>
                        Diet done
                      </div>
                    </div>
                  </div>
                </div>

                {client.level !== 'advanced' && (
                  <div
                    style={{
                      background: client.readyToUpgrade
                        ? 'rgba(57,255,20,0.055)'
                        : 'rgba(255,255,255,0.025)',
                      border: client.readyToUpgrade
                        ? '1px solid rgba(57,255,20,0.18)'
                        : '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '10px',
                      padding: '12px',
                      marginBottom: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase' }}>
                        30-day level progress
                      </span>

                      <span
                        style={{
                          color: client.readyToUpgrade ? 'var(--neon)' : 'var(--text)',
                          fontWeight: 900,
                          fontSize: '0.85rem',
                        }}
                      >
                        {client.progress30Days || 0}% / {client.requiredProgress || 0}%
                      </span>
                    </div>

                    <div
                      style={{
                        height: '5px',
                        background: 'rgba(255,255,255,0.08)',
                        borderRadius: '999px',
                        overflow: 'hidden',
                        marginBottom: '8px',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(client.progress30Days || 0, 100)}%`,
                          background: client.readyToUpgrade ? 'var(--neon)' : 'var(--electric)',
                          borderRadius: '999px',
                          transition: 'width 0.8s ease',
                        }}
                      />
                    </div>

                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', lineHeight: 1.5 }}>
                      {client.readyToUpgrade
                        ? `Ready to upgrade to ${prettyLevel(client.nextLevel)}.`
                        : `Needs ${client.requiredProgress || 0}% progress and ${client.minimumDoneItems || 0} completed items.`}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => navigate(`/coach/manage/${client.id}`)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '9px',
                      border: 'none',
                      cursor: 'pointer',
                      background: 'var(--electric)',
                      color: 'var(--void)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      boxShadow: 'var(--glow-sm)',
                      transition: 'var(--transition)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    Manage
                    <ArrowRight size={15} />
                  </button>

                  {client.readyToUpgrade && client.nextLevel && (
                    <button
                      onClick={() => setUpgradeModal(client)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '9px',
                        border: '1px solid rgba(57,255,20,0.25)',
                        background: 'rgba(57,255,20,0.08)',
                        color: 'var(--neon)',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        transition: 'var(--transition)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Upgrade
                    </button>
                  )}

                  <button
                    onClick={() => setDisableModal(client)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '9px',
                      border: '1px solid rgba(255,71,87,0.2)',
                      background: 'transparent',
                      color: 'var(--danger)',
                      cursor: 'pointer',
                      transition: 'var(--transition)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    onMouseEnter={e => {
                      e.target.style.background = 'rgba(255,71,87,0.08)';
                    }}
                    onMouseLeave={e => {
                      e.target.style.background = 'transparent';
                    }}
                  >
                    <Ban size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {view === 'list' && (
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1.5fr 1fr 1.4fr 150px',
                padding: '12px 20px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              {['CLIENT', 'CONTACT', 'LEVEL', 'PROGRESS', 'ACTIONS'].map(h => (
                <div
                  key={h}
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    letterSpacing: '1.5px',
                  }}
                >
                  {h}
                </div>
              ))}
            </div>

            {filtered.map((client, i) => (
              <div
                key={client.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.5fr 1fr 1.4fr 150px',
                  padding: '16px 20px',
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  alignItems: 'center',
                  transition: 'var(--transition)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(0,212,255,0.03)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '9px',
                      background: `linear-gradient(135deg, ${levelColor(client.level)}, #0066AA)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                      color: 'var(--void)',
                      flexShrink: 0,
                    }}
                  >
                    {client.name.split(' ').map(n => n[0]).join('')}
                  </div>

                  <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text)' }}>
                    {client.name}
                  </span>
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {client.email}
                </div>

                <div>
                  <span
                    style={{
                      background: levelBg(client.level),
                      borderRadius: '6px',
                      padding: '3px 8px',
                      fontSize: '0.7rem',
                      color: levelColor(client.level),
                      fontWeight: 700,
                      textTransform: 'capitalize',
                    }}
                  >
                    {client.level || '—'}
                  </span>

                  {client.readyToUpgrade && (
                    <div
                      style={{
                        color: 'var(--neon)',
                        fontSize: '0.67rem',
                        marginTop: '5px',
                        fontWeight: 800,
                      }}
                    >
                      Ready for {prettyLevel(client.nextLevel)}
                    </div>
                  )}
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <div
                      style={{
                        flex: 1,
                        maxWidth: '90px',
                        height: '4px',
                        background: 'rgba(255,255,255,0.08)',
                        borderRadius: '4px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${client.todayProgress || client.progress || 0}%`,
                          background: 'var(--electric)',
                          borderRadius: '4px',
                        }}
                      />
                    </div>

                    <span style={{ fontSize: '0.75rem', color: 'var(--electric)', fontWeight: 600 }}>
                      {client.todayProgress || client.progress || 0}%
                    </span>
                  </div>

                  <div
                    style={{
                      color: client.readyToUpgrade ? 'var(--neon)' : 'var(--text-muted)',
                      fontSize: '0.68rem',
                      fontWeight: client.readyToUpgrade ? 800 : 500,
                    }}
                  >
                    30d: {client.progress30Days || 0}%
                    {client.requiredProgress ? ` / ${client.requiredProgress}%` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => navigate(`/coach/manage/${client.id}`)}
                    style={{
                      padding: '7px 12px',
                      borderRadius: '7px',
                      border: 'none',
                      background: 'var(--electric)',
                      color: 'var(--void)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    Manage
                  </button>

                  {client.readyToUpgrade && client.nextLevel && (
                    <button
                      onClick={() => setUpgradeModal(client)}
                      style={{
                        padding: '7px 10px',
                        borderRadius: '7px',
                        border: '1px solid rgba(57,255,20,0.25)',
                        background: 'rgba(57,255,20,0.08)',
                        color: 'var(--neon)',
                        fontWeight: 800,
                        cursor: 'pointer',
                        fontSize: '0.72rem',
                      }}
                    >
                      Upgrade
                    </button>
                  )}

                  <button
                    onClick={() => setDisableModal(client)}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '7px',
                      border: '1px solid rgba(255,71,87,0.2)',
                      background: 'transparent',
                      color: 'var(--danger)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ban size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            <Search size={48} style={{ marginBottom: '12px' }} />
            <p>No clients match your search.</p>
          </div>
        )}
      </div>

      {upgradeModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            zIndex: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
          onClick={() => setUpgradeModal(null)}
        >
          <div
            style={{
              background: 'var(--surface2)',
              border: '1px solid rgba(57,255,20,0.25)',
              borderRadius: 'var(--radius-xl)',
              padding: '36px',
              maxWidth: '440px',
              width: '100%',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <Rocket size={48} style={{ color: 'var(--neon)' }} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                letterSpacing: '1px',
                textAlign: 'center',
                marginBottom: '12px',
              }}
            >
              UPGRADE LEVEL
            </h3>

            <p
              style={{
                color: 'var(--text-dim)',
                fontSize: '0.88rem',
                textAlign: 'center',
                lineHeight: 1.7,
                marginBottom: '22px',
              }}
            >
              <strong style={{ color: 'var(--text)' }}>{upgradeModal.name}</strong>{' '}
              is ready to move from{' '}
              <strong style={{ color: levelColor(upgradeModal.level) }}>
                {prettyLevel(upgradeModal.level)}
              </strong>{' '}
              to{' '}
              <strong style={{ color: 'var(--neon)' }}>
                {prettyLevel(upgradeModal.nextLevel)}
              </strong>.
            </p>

            <div
              style={{
                background: 'rgba(57,255,20,0.06)',
                border: '1px solid rgba(57,255,20,0.18)',
                borderRadius: '12px',
                padding: '14px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700 }}>
                  30-day progress
                </span>

                <span style={{ color: 'var(--neon)', fontWeight: 900 }}>
                  {upgradeModal.progress30Days || 0}%
                </span>
              </div>

              <div
                style={{
                  height: '6px',
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(upgradeModal.progress30Days || 0, 100)}%`,
                    background: 'var(--neon)',
                    borderRadius: '999px',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                disabled={upgrading}
                onClick={() => setUpgradeModal(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-dim)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: upgrading ? 'not-allowed' : 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                disabled={upgrading}
                onClick={handleUpgrade}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: upgrading ? 'rgba(57,255,20,0.35)' : 'var(--neon)',
                  color: 'var(--void)',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  cursor: upgrading ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                {upgrading && (
                  <LoaderCircle size={16} style={{ animation: 'spin 1s linear infinite' }} />
                )}
                {upgrading ? 'Upgrading...' : 'Upgrade'}
              </button>
            </div>
          </div>
        </div>
      )}

      {disableModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            zIndex: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
          onClick={() => setDisableModal(null)}
        >
          <div
            style={{
              background: 'var(--surface2)',
              border: '1px solid rgba(255,71,87,0.25)',
              borderRadius: 'var(--radius-xl)',
              padding: '36px',
              maxWidth: '400px',
              width: '100%',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <Ban size={44} style={{ color: 'var(--danger)' }} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                letterSpacing: '1px',
                textAlign: 'center',
                marginBottom: '12px',
              }}
            >
              DISABLE ACCOUNT
            </h3>

            <p
              style={{
                color: 'var(--text-dim)',
                fontSize: '0.88rem',
                textAlign: 'center',
                lineHeight: 1.7,
                marginBottom: '28px',
              }}
            >
              Are you sure you want to disable{' '}
              <strong style={{ color: 'var(--text)' }}>{disableModal.name}</strong>
              's account?
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setDisableModal(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-dim)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                onClick={() => handleDisable(disableModal.id)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'var(--danger)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Disable Account
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        input::placeholder {
          color: rgba(232,244,248,0.2);
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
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
    </DashLayout>
  );
}