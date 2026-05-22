import React, { useState } from 'react';
import {
  UserRound,
  KeyRound,
  TriangleAlert,
  Download,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { DashLayout } from '../../components/Navbar';

export default function CoachSettings() {
  const { user, authFetch, updateUser, logout } = useAuth();

  const [toast, setToast] = useState(null);
  const [activeSection, setActiveSection] = useState('profile');
  const [deleteModal, setDeleteModal] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  };

  const [profile, setProfile] = useState({
    firstName: user?.firstName || user?.name?.split(' ')[0] || '',
    lastName: user?.lastName || user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });

  const [pw, setPw] = useState({
    current: '',
    newPass: '',
    confirm: '',
  });

  const [showPw, setShowPw] = useState({
    current: false,
    new: false,
  });

  const setP = key => event => {
    setProfile({ ...profile, [key]: event.target.value });
  };

  const setPw_ = key => event => {
    setPw({ ...pw, [key]: event.target.value });
  };

  const inputS = {
    width: '100%',
    padding: '12px 15px',
    borderRadius: '10px',
    boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(0,212,255,0.1)',
    color: 'var(--text)',
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'var(--transition)',
  };

  const iFocus = event => {
    event.target.style.borderColor = 'var(--electric)';
    event.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.08)';
  };

  const iBlur = event => {
    event.target.style.borderColor = 'rgba(0,212,255,0.1)';
    event.target.style.boxShadow = 'none';
  };

  const LB = ({ c }) => (
    <label
      style={{
        display: 'block',
        fontSize: '0.7rem',
        fontWeight: 700,
        color: 'var(--text-muted)',
        letterSpacing: '1px',
        textTransform: 'uppercase',
        marginBottom: '7px',
      }}
    >
      {c}
    </label>
  );

  const sections = [
    {
      key: 'profile',
      icon: <UserRound size={17} />,
      label: 'Profile',
    },
    {
      key: 'password',
      icon: <KeyRound size={17} />,
      label: 'Password',
    },
    {
      key: 'danger',
      icon: <TriangleAlert size={17} />,
      label: 'Danger Zone',
    },
  ];

  const handleExportData = async () => {
    try {
      await new Promise((resolve, reject) => {
        if (window.XLSX) {
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });

      const XLSX = window.XLSX;

      const [clients, exercises, foods] = await Promise.all([
        authFetch('/clients').catch(() => []),
        authFetch('/exercises').catch(() => []),
        authFetch('/foods').catch(() => []),
      ]);

      const wb = XLSX.utils.book_new();

      const coachRows = [
        ['Field', 'Value'],
        ['First Name', profile.firstName],
        ['Last Name', profile.lastName],
        ['Email', profile.email],
        ['Phone', profile.phone],
        ['Bio', profile.bio],
        ['Exported At', new Date().toISOString()],
      ];

      const wsCoach = XLSX.utils.aoa_to_sheet(coachRows);
      wsCoach['!cols'] = [{ wch: 18 }, { wch: 40 }];
      XLSX.utils.book_append_sheet(wb, wsCoach, 'Coach Info');

      const clientsArr = Array.isArray(clients) ? clients : clients?.data || [];
      if (clientsArr.length > 0) {
        const wsClients = XLSX.utils.json_to_sheet(clientsArr);
        XLSX.utils.book_append_sheet(wb, wsClients, 'Clients');
      } else {
        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.aoa_to_sheet([['No clients found']]),
          'Clients'
        );
      }

      const exercisesArr = Array.isArray(exercises) ? exercises : exercises?.data || [];
      if (exercisesArr.length > 0) {
        const wsExercises = XLSX.utils.json_to_sheet(exercisesArr);
        XLSX.utils.book_append_sheet(wb, wsExercises, 'Exercises');
      } else {
        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.aoa_to_sheet([['No exercises found']]),
          'Exercises'
        );
      }

      const foodsArr = Array.isArray(foods) ? foods : foods?.data || [];
      if (foodsArr.length > 0) {
        const wsFoods = XLSX.utils.json_to_sheet(foodsArr);
        XLSX.utils.book_append_sheet(wb, wsFoods, 'Foods');
      } else {
        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.aoa_to_sheet([['No foods found']]),
          'Foods'
        );
      }

      XLSX.writeFile(
        wb,
        `coachit-export-${new Date().toISOString().slice(0, 10)}.xlsx`
      );

      showToast('Data exported successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Export failed.', 'error');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await authFetch('/account/delete-request', { method: 'POST' });
      setDeleteModal(false);
      showToast('Account deletion requested.', 'success');
      setTimeout(() => logout(), 2000);
    } catch (err) {
      console.error(err);
      showToast('Failed to delete account.', 'error');
      setDeleteModal(false);
    }
  };

  const toastColor =
    toast?.type === 'error'
      ? 'var(--danger)'
      : toast?.type === 'warning'
        ? 'var(--warning)'
        : 'var(--electric)';

  const toastIcon =
    toast?.type === 'error' ? (
      <XCircle size={18} />
    ) : toast?.type === 'warning' ? (
      <AlertCircle size={18} />
    ) : (
      <CheckCircle2 size={18} />
    );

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

        <div style={{ marginBottom: '32px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              fontSize: 'clamp(2rem,4vw,2.8rem)',
              letterSpacing: '1px',
              marginBottom: '4px',
            }}
          >
            COACH <span style={{ color: 'var(--electric)' }}>SETTINGS</span>
          </h1>

          <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>
            Manage your account, security, and preferences.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '220px 1fr',
            gap: '16px',
          }}
          className="settings-grid"
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '8px',
              height: 'fit-content',
            }}
          >
            {sections.map(section => (
              <button
                key={section.key}
                onClick={() => setActiveSection(section.key)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '9px',
                  border: 'none',
                  background:
                    activeSection === section.key
                      ? section.key === 'danger'
                        ? 'rgba(255,71,87,0.1)'
                        : 'rgba(0,212,255,0.1)'
                      : 'transparent',
                  color:
                    activeSection === section.key
                      ? section.key === 'danger'
                        ? 'var(--danger)'
                        : 'var(--electric)'
                      : 'var(--text-dim)',
                  fontWeight: activeSection === section.key ? 700 : 400,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'var(--transition)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '2px',
                  borderLeft: `3px solid ${
                    activeSection === section.key
                      ? section.key === 'danger'
                        ? 'var(--danger)'
                        : 'var(--electric)'
                      : 'transparent'
                  }`,
                }}
                onMouseEnter={event => {
                  if (activeSection !== section.key) {
                    event.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  }
                }}
                onMouseLeave={event => {
                  if (activeSection !== section.key) {
                    event.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
          </div>

          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '28px',
            }}
          >
            {activeSection === 'profile' && (
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.6rem',
                    fontWeight: 900,
                    letterSpacing: '1px',
                    marginBottom: '24px',
                    color: 'var(--electric)',
                  }}
                >
                  PROFILE INFO
                </h2>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                    marginBottom: '28px',
                    paddingBottom: '24px',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, var(--electric), #0099CC)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.8rem',
                      fontWeight: 900,
                      color: 'var(--void)',
                      boxShadow: 'var(--glow-md)',
                      flexShrink: 0,
                    }}
                  >
                    {profile.firstName[0]}
                    {profile.lastName[0]}
                  </div>

                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '1rem',
                        marginBottom: '4px',
                      }}
                    >
                      {profile.firstName} {profile.lastName}
                    </div>

                    <span
                      style={{
                        background: 'rgba(57,255,20,0.08)',
                        border: '1px solid rgba(57,255,20,0.2)',
                        borderRadius: '50px',
                        padding: '3px 12px',
                        fontSize: '0.7rem',
                        color: 'var(--neon)',
                        fontWeight: 700,
                        letterSpacing: '1px',
                      }}
                    >
                      COACH
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '14px',
                    marginBottom: '14px',
                  }}
                >
                  <div>
                    <LB c="First Name" />
                    <input
                      style={inputS}
                      value={profile.firstName}
                      onChange={setP('firstName')}
                      onFocus={iFocus}
                      onBlur={iBlur}
                    />
                  </div>

                  <div>
                    <LB c="Last Name" />
                    <input
                      style={inputS}
                      value={profile.lastName}
                      onChange={setP('lastName')}
                      onFocus={iFocus}
                      onBlur={iBlur}
                    />
                  </div>

                  <div>
                    <LB c="Email" />
                    <input
                      style={{
                        ...inputS,
                        opacity: 0.6,
                        cursor: 'not-allowed',
                      }}
                      type="email"
                      value={profile.email}
                      readOnly
                    />
                  </div>

                  <div>
                    <LB c="Phone" />
                    <input
                      style={inputS}
                      value={profile.phone}
                      onChange={setP('phone')}
                      onFocus={iFocus}
                      onBlur={iBlur}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <LB c="Bio" />
                  <textarea
                    style={{
                      ...inputS,
                      minHeight: '90px',
                      resize: 'vertical',
                    }}
                    value={profile.bio}
                    onChange={setP('bio')}
                    onFocus={iFocus}
                    onBlur={iBlur}
                  />
                </div>

                <button
                  onClick={async () => {
                    try {
                      await authFetch('/auth/profile', {
                        method: 'PUT',
                        body: JSON.stringify({
                          firstName: profile.firstName,
                          lastName: profile.lastName,
                          phone: profile.phone,
                          bio: profile.bio,
                        }),
                      });

                      updateUser({
                        firstName: profile.firstName,
                        lastName: profile.lastName,
                        name: `${profile.firstName} ${profile.lastName}`,
                        phone: profile.phone,
                        bio: profile.bio,
                      });

                      showToast('Profile updated successfully.', 'success');
                    } catch (err) {
                      console.error(err);
                      showToast('Failed to update profile.', 'error');
                    }
                  }}
                  style={{
                    padding: '12px 28px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'var(--electric)',
                    color: 'var(--void)',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    boxShadow: 'var(--glow-sm)',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={event => {
                    event.target.style.boxShadow = 'var(--glow-md)';
                    event.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={event => {
                    event.target.style.boxShadow = 'var(--glow-sm)';
                    event.target.style.transform = 'translateY(0)';
                  }}
                >
                  Save Profile
                </button>
              </div>
            )}

            {activeSection === 'password' && (
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.6rem',
                    fontWeight: 900,
                    letterSpacing: '1px',
                    marginBottom: '24px',
                    color: 'var(--electric)',
                  }}
                >
                  CHANGE PASSWORD
                </h2>

                <div
                  style={{
                    maxWidth: '420px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div>
                    <LB c="Current Password" />
                    <div style={{ position: 'relative' }}>
                      <input
                        style={{
                          ...inputS,
                          paddingRight: '46px',
                        }}
                        type={showPw.current ? 'text' : 'password'}
                        placeholder="Enter current password"
                        value={pw.current}
                        onChange={setPw_('current')}
                        onFocus={iFocus}
                        onBlur={iBlur}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPw(prev => ({
                            ...prev,
                            current: !prev.current,
                          }))
                        }
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {showPw.current ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <LB c="New Password" />
                    <div style={{ position: 'relative' }}>
                      <input
                        style={{
                          ...inputS,
                          paddingRight: '46px',
                        }}
                        type={showPw.new ? 'text' : 'password'}
                        placeholder="Min. 6 characters"
                        value={pw.newPass}
                        onChange={setPw_('newPass')}
                        onFocus={iFocus}
                        onBlur={iBlur}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPw(prev => ({
                            ...prev,
                            new: !prev.new,
                          }))
                        }
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {showPw.new ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <LB c="Confirm New Password" />
                    <input
                      style={{
                        ...inputS,
                        borderColor:
                          pw.confirm && pw.confirm !== pw.newPass
                            ? 'var(--danger)'
                            : 'rgba(0,212,255,0.1)',
                      }}
                      type="password"
                      placeholder="Confirm new password"
                      value={pw.confirm}
                      onChange={setPw_('confirm')}
                      onFocus={iFocus}
                      onBlur={iBlur}
                    />

                    {pw.confirm && pw.confirm !== pw.newPass && (
                      <p
                        style={{
                          color: 'var(--danger)',
                          fontSize: '0.75rem',
                          marginTop: '5px',
                        }}
                      >
                        Passwords do not match
                      </p>
                    )}
                  </div>

                  <button
                    onClick={async () => {
                      if (pw.newPass !== pw.confirm || pw.newPass.length < 6) {
                        showToast('Check password fields.', 'warning');
                        return;
                      }

                      try {
                        await authFetch('/auth/password', {
                          method: 'PUT',
                          body: JSON.stringify({
                            currentPassword: pw.current,
                            newPassword: pw.newPass,
                          }),
                        });

                        showToast('Password changed successfully.', 'success');

                        setPw({
                          current: '',
                          newPass: '',
                          confirm: '',
                        });
                      } catch (err) {
                        showToast(err.message || 'Failed to change password.', 'error');
                      }
                    }}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'var(--electric)',
                      color: 'var(--void)',
                      fontWeight: 800,
                      cursor: 'pointer',
                      boxShadow: 'var(--glow-sm)',
                      transition: 'var(--transition)',
                      marginTop: '8px',
                    }}
                    onMouseEnter={event => {
                      event.target.style.boxShadow = 'var(--glow-md)';
                      event.target.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={event => {
                      event.target.style.boxShadow = 'var(--glow-sm)';
                      event.target.style.transform = 'translateY(0)';
                    }}
                  >
                    Update Password
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'danger' && (
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.6rem',
                    fontWeight: 900,
                    letterSpacing: '1px',
                    marginBottom: '8px',
                    color: 'var(--danger)',
                  }}
                >
                  DANGER ZONE
                </h2>

                <p
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    marginBottom: '28px',
                  }}
                >
                  These actions are irreversible. Proceed with extreme caution.
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {[
                    {
                      icon: <Download size={22} />,
                      title: 'Export All Data',
                      desc: 'Download a copy of all your client data, exercises, and plans as an Excel file.',
                      btnLabel: 'Export Data',
                      btnColor: 'var(--electric)',
                      action: handleExportData,
                    },
                    {
                      icon: <Trash2 size={22} />,
                      title: 'Delete Account',
                      desc: 'Permanently delete your account and all associated data. This cannot be undone.',
                      btnLabel: 'Delete Account',
                      btnColor: 'var(--danger)',
                      action: () => setDeleteModal(true),
                    },
                  ].map((item, index) => (
                    <div
                      key={item.title}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px',
                        padding: '20px',
                        borderRadius: '12px',
                        background: 'rgba(255,255,255,0.02)',
                        border: `1px solid ${
                          index === 1
                            ? 'rgba(255,71,87,0.2)'
                            : 'var(--border-subtle)'
                        }`,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          gap: '14px',
                          alignItems: 'flex-start',
                        }}
                      >
                        <span
                          style={{
                            marginTop: '2px',
                            color: item.btnColor,
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          {item.icon}
                        </span>

                        <div>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: '0.9rem',
                              marginBottom: '3px',
                            }}
                          >
                            {item.title}
                          </div>

                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-muted)',
                              lineHeight: 1.5,
                              maxWidth: '380px',
                            }}
                          >
                            {item.desc}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={item.action}
                        style={{
                          padding: '9px 18px',
                          borderRadius: '8px',
                          border: `1px solid ${item.btnColor}44`,
                          background: 'transparent',
                          color: item.btnColor,
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          transition: 'var(--transition)',
                          flexShrink: 0,
                        }}
                        onMouseEnter={event => {
                          event.currentTarget.style.background = item.btnColor + '18';
                          event.currentTarget.style.borderColor = item.btnColor;
                        }}
                        onMouseLeave={event => {
                          event.currentTarget.style.background = 'transparent';
                          event.currentTarget.style.borderColor = item.btnColor + '44';
                        }}
                      >
                        {item.btnLabel}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {deleteModal && (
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
          onClick={() => setDeleteModal(false)}
        >
          <div
            style={{
              background: 'var(--surface2)',
              border: '1px solid rgba(255,71,87,0.3)',
              borderRadius: 'var(--radius-xl)',
              padding: '36px',
              maxWidth: '400px',
              width: '100%',
              textAlign: 'center',
            }}
            onClick={event => event.stopPropagation()}
          >
            <div style={{ marginBottom: '14px' }}>
              <TriangleAlert size={52} style={{ color: 'var(--danger)' }} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                letterSpacing: '1px',
                color: 'var(--danger)',
                marginBottom: '12px',
              }}
            >
              DELETE ACCOUNT
            </h3>

            <p
              style={{
                color: 'var(--text-dim)',
                fontSize: '0.88rem',
                lineHeight: 1.7,
                marginBottom: '28px',
              }}
            >
              Are you sure you want to permanently delete your account? This action{' '}
              <strong style={{ color: 'var(--danger)' }}>cannot be undone</strong>{' '}
              and all your data will be lost forever.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setDeleteModal(false)}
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
                onClick={handleDeleteAccount}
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
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        input::placeholder,
        textarea::placeholder {
          color: rgba(232,244,248,0.16);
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

        @media(max-width:768px) {
          .settings-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </DashLayout>
  );
}