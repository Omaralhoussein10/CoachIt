import { useAuth } from '../../context/AuthContext';
import React, { useState, useEffect } from 'react';
import {
  Search,
  LoaderCircle,
  CheckCircle2,
  Trash2,
  RotateCcw,
  LockOpen,
  TriangleAlert,
  XCircle,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';

const levelColor = l =>
  l === 'advanced'
    ? 'var(--orange)'
    : l === 'intermediate'
      ? 'var(--electric)'
      : 'var(--neon)';

export default function DisabledAccounts() {
  const { authFetch } = useAuth();

  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoreId, setRestoreId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    loadDisabled();
  }, []);

  const loadDisabled = async () => {
    try {
      const data = await authFetch('/clients/disabled');
      setAccounts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async id => {
    const acc = accounts.find(a => a.id === id);

    try {
      await authFetch(`/clients/${id}/restore`, { method: 'PUT' });
      setAccounts(prev => prev.filter(a => a.id !== id));
      showToast(`${acc?.name || 'Account'} has been restored.`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to restore account.', 'error');
    }

    setRestoreId(null);
  };

  const handleDelete = async id => {
    try {
      await authFetch(`/clients/${id}`, { method: 'DELETE' });
      setAccounts(prev => prev.filter(a => a.id !== id));
      showToast('Account permanently deleted.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to delete account.', 'error');
    }

    setDeleteId(null);
  };

  const filtered = accounts.filter(
    a =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase())
  );

  const inputS = {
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
  };

  const toastColor =
    toast?.type === 'error' ? 'var(--danger)' : 'var(--success)';

  const toastIcon =
    toast?.type === 'error' ? (
      <XCircle size={18} />
    ) : (
      <CheckCircle2 size={18} />
    );

  if (loading) {
    return (
      <DashLayout>
        <div
          style={{
            padding: '80px',
            textAlign: 'center',
            color: 'var(--danger)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
          }}
        >
          <LoaderCircle
            size={22}
            style={{ animation: 'spin 1s linear infinite' }}
          />
          Loading disabled accounts...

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
              border: `1px solid ${toastColor}55`,
              borderRadius: '12px',
              padding: '14px 20px',
              color: toastColor,
              fontSize: '0.88rem',
              fontWeight: 600,
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              animation: 'fadeIn 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {toastIcon}
            {toast.message}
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
              DISABLED <span style={{ color: 'var(--danger)' }}>ACCOUNTS</span>
            </h1>

            <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
              {accounts.length} account{accounts.length !== 1 ? 's' : ''}{' '}
              currently disabled · Restore or permanently delete
            </p>
          </div>

          <div
            style={{
              background: 'rgba(255,71,87,0.1)',
              border: '1px solid rgba(255,71,87,0.25)',
              borderRadius: '12px',
              padding: '14px 20px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                fontWeight: 900,
                color: 'var(--danger)',
                lineHeight: 1,
              }}
            >
              {accounts.length}
            </div>

            <div
              style={{
                fontSize: '0.65rem',
                color: 'rgba(255,71,87,0.7)',
                fontWeight: 700,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                marginTop: '2px',
              }}
            >
              DISABLED
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            maxWidth: '400px',
            marginBottom: '24px',
          }}
        >
          <Search
            size={17}
            style={{
              position: 'absolute',
              left: '13px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search disabled accounts..."
            style={inputS}
            onFocus={e => {
              e.target.style.borderColor = 'var(--danger)';
              e.target.style.boxShadow = '0 0 0 3px rgba(255,71,87,0.08)';
            }}
            onBlur={e => {
              e.target.style.borderColor = 'var(--border-subtle)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {accounts.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '80px 24px',
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-xl)',
            }}
          >
            <CheckCircle2
              size={64}
              style={{ color: 'var(--success)', marginBottom: '16px' }}
            />

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.8rem',
                letterSpacing: '1px',
                color: 'var(--success)',
                marginBottom: '8px',
              }}
            >
              ALL CLEAR
            </h3>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No disabled accounts. All clients are active.
            </p>
          </div>
        )}

        {filtered.length > 0 && (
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
                gridTemplateColumns: '2fr 1.5fr 0.6fr 0.8fr 1.5fr 160px',
                padding: '12px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                background: 'rgba(255,71,87,0.04)',
              }}
            >
              {['CLIENT', 'EMAIL', 'AGE', 'LEVEL', 'REASON / DATE', 'ACTIONS'].map(
                h => (
                  <div
                    key={h}
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      color: 'rgba(255,71,87,0.7)',
                      letterSpacing: '1.5px',
                    }}
                  >
                    {h}
                  </div>
                )
              )}
            </div>

            {filtered.map((acc, index) => (
              <div
                key={acc.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.5fr 0.6fr 0.8fr 1.5fr 160px',
                  padding: '16px 20px',
                  borderBottom:
                    index < filtered.length - 1
                      ? '1px solid var(--border-subtle)'
                      : 'none',
                  alignItems: 'center',
                  transition: 'var(--transition)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,71,87,0.03)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '9px',
                      background: 'rgba(255,71,87,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                      color: 'var(--danger)',
                      flexShrink: 0,
                    }}
                  >
                    {acc.name.split(' ').map(n => n[0]).join('')}
                  </div>

                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.88rem',
                        color: 'var(--text)',
                      }}
                    >
                      {acc.name}
                    </div>

                    <div
                      style={{
                        fontSize: '0.62rem',
                        color: 'var(--danger)',
                        fontWeight: 600,
                        letterSpacing: '1px',
                      }}
                    >
                      DISABLED
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {acc.email}
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text)' }}>
                  {acc.age || '—'}
                </div>

                <div>
                  {acc.level ? (
                    <span
                      style={{
                        background: levelColor(acc.level) + '18',
                        borderRadius: '6px',
                        padding: '3px 7px',
                        fontSize: '0.68rem',
                        color: levelColor(acc.level),
                        fontWeight: 700,
                        textTransform: 'capitalize',
                      }}
                    >
                      {acc.level}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>—</span>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-dim)',
                      marginBottom: '2px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {acc.reason || 'No reason'}
                  </div>

                  <div
                    style={{
                      fontSize: '0.68rem',
                      color: 'rgba(255,71,87,0.6)',
                    }}
                  >
                    {acc.disabledAt
                      ? new Date(acc.disabledAt).toLocaleDateString('en-GB')
                      : '—'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => setRestoreId(acc.id)}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      background: 'var(--success)',
                      color: 'var(--void)',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <RotateCcw size={14} />
                    Restore
                  </button>

                  <button
                    onClick={() => setDeleteId(acc.id)}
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
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {filtered.length === 0 && accounts.length > 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '40px',
              color: 'var(--text-muted)',
            }}
          >
            <p>No accounts match your search.</p>
          </div>
        )}
      </div>

      {restoreId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
          onClick={() => setRestoreId(null)}
        >
          <div
            style={{
              background: 'var(--surface2)',
              border: '1px solid rgba(0,229,160,0.25)',
              borderRadius: 'var(--radius-xl)',
              padding: '36px',
              maxWidth: '380px',
              width: '100%',
              textAlign: 'center',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ marginBottom: '14px' }}>
              <LockOpen size={52} style={{ color: 'var(--success)' }} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.8rem',
                letterSpacing: '1px',
                color: 'var(--success)',
                marginBottom: '10px',
              }}
            >
              RESTORE ACCOUNT
            </h3>

            <p
              style={{
                color: 'var(--text-dim)',
                fontSize: '0.88rem',
                lineHeight: 1.7,
                marginBottom: '28px',
              }}
            >
              <strong style={{ color: 'var(--text)' }}>
                {accounts.find(a => a.id === restoreId)?.name}
              </strong>{' '}
              will regain full access to their account and plans.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setRestoreId(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-dim)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                onClick={() => handleRestore(restoreId)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'var(--success)',
                  color: 'var(--void)',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Restore
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
          onClick={() => setDeleteId(null)}
        >
          <div
            style={{
              background: 'var(--surface2)',
              border: '1px solid rgba(255,71,87,0.3)',
              borderRadius: 'var(--radius-xl)',
              padding: '36px',
              maxWidth: '380px',
              width: '100%',
              textAlign: 'center',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ marginBottom: '14px' }}>
              <TriangleAlert size={52} style={{ color: 'var(--danger)' }} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.8rem',
                letterSpacing: '1px',
                color: 'var(--danger)',
                marginBottom: '10px',
              }}
            >
              PERMANENT DELETE
            </h3>

            <p
              style={{
                color: 'var(--text-dim)',
                fontSize: '0.88rem',
                lineHeight: 1.7,
                marginBottom: '28px',
              }}
            >
              This action{' '}
              <strong style={{ color: 'var(--danger)' }}>cannot be undone</strong>.
              All data for{' '}
              <strong style={{ color: 'var(--text)' }}>
                {accounts.find(a => a.id === deleteId)?.name}
              </strong>{' '}
              will be erased forever.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setDeleteId(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-dim)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              <button
                onClick={() => handleDelete(deleteId)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'var(--danger)',
                  color: '#fff',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        input::placeholder {
          color: rgba(232,244,248,0.18);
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