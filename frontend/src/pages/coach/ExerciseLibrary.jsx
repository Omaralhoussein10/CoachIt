import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search as SearchIcon,
  Lightbulb,
  Video,
  Pencil,
  Trash2,
  Save,
  X,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

const MUSCLES = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'Cardio',
  'Full Body',
  'Other',
];

const LEVELS = ['All', 'beginner', 'intermediate', 'advanced'];

const emptyExercise = () => ({
  name: '',
  muscleGroup: 'Chest',
  equipment: '',
  level: 'beginner',
  youtubeUrl: '',
  notes: '',
});

export default function ExerciseLibrary() {
  const { authFetch } = useAuth();

  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyExercise());
  const [saving, setSaving] = useState(false);

  const loadExercises = async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();

      if (muscleFilter !== 'All') params.set('muscle', muscleFilter);
      if (levelFilter !== 'All') params.set('level', levelFilter);
      if (search.trim()) params.set('q', search.trim());

      const data = await authFetch(
        `/exercises${params.toString() ? `?${params}` : ''}`
      );

      setExercises(data);
    } catch (err) {
      setError(err.message || 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercises();
  }, [muscleFilter, levelFilter]);

  const filtered = useMemo(
    () =>
      exercises.filter(exercise =>
        exercise.name.toLowerCase().includes(search.toLowerCase())
      ),
    [exercises, search]
  );

  const set = key => event => {
    setForm(prev => ({ ...prev, [key]: event.target.value }));
  };

  const openAdd = () => {
    setForm(emptyExercise());
    setModal('add');
  };

  const openEdit = exercise => {
    setForm({
      name: exercise.name || '',
      muscleGroup: exercise.muscleGroup || exercise.muscle_group || 'Other',
      equipment: exercise.equipment || '',
      level: exercise.level || 'beginner',
      youtubeUrl: exercise.youtubeUrl || exercise.youtube_url || '',
      notes: exercise.notes || '',
    });

    setModal(exercise);
  };

  const saveExercise = async () => {
    if (!form.name.trim()) {
      setError('Exercise name is required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (modal === 'add') {
        await authFetch('/exercises', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      } else {
        await authFetch(`/exercises/${modal.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      }

      setModal(null);
      await loadExercises();
    } catch (err) {
      setError(err.message || 'Could not save exercise');
    } finally {
      setSaving(false);
    }
  };

  const deleteExercise = async exercise => {
    if (!window.confirm(`Delete ${exercise.name}?`)) return;

    try {
      await authFetch(`/exercises/${exercise.id}`, {
        method: 'DELETE',
      });

      await loadExercises();
    } catch (err) {
      setError(err.message || 'Could not delete exercise');
    }
  };

  const inputS = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(0,212,255,0.14)',
    color: 'var(--text)',
    boxSizing: 'border-box',
  };

  const btn = {
    border: 'none',
    borderRadius: 10,
    padding: '10px 14px',
    fontWeight: 800,
    cursor: 'pointer',
  };

  return (
    <DashLayout>
      <div style={{ padding: '36px 32px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 24,
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.5rem',
                marginBottom: 6,
              }}
            >
              EXERCISE <span style={{ color: 'var(--electric)' }}>LIBRARY</span>
            </h1>

            <p style={{ color: 'var(--text-dim)' }}>
              {exercises.length} exercises from library
            </p>
          </div>

          <button
            onClick={openAdd}
            style={{
              ...btn,
              background: 'var(--electric)',
              color: 'var(--void)',
              height: 44,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Plus size={17} />
            Add Exercise
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'rgba(255,71,87,0.12)',
              color: 'var(--danger)',
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 20,
          }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <SearchIcon
              size={16}
              style={{
                position: 'absolute',
                left: 13,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />

            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              onKeyDown={event => event.key === 'Enter' && loadExercises()}
              placeholder="Search exercises..."
              style={{
                ...inputS,
                paddingLeft: 38,
              }}
            />
          </div>

          <select
            value={muscleFilter}
            onChange={event => setMuscleFilter(event.target.value)}
            style={{ ...inputS, width: 170 }}
          >
            {MUSCLES.map(muscle => (
              <option key={muscle}>{muscle}</option>
            ))}
          </select>

          <select
            value={levelFilter}
            onChange={event => setLevelFilter(event.target.value)}
            style={{ ...inputS, width: 170 }}
          >
            {LEVELS.map(level => (
              <option key={level}>{level}</option>
            ))}
          </select>

          <button
            onClick={loadExercises}
            style={{
              ...btn,
              background: 'var(--electric)',
              color: 'var(--void)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <SearchIcon size={16} />
            Search
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 14,
          }}
        >
          {loading ? (
            <div style={{ color: 'var(--text-dim)' }}>
              Loading exercises...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ color: 'var(--text-dim)' }}>
              No exercises found. Add exercises to library.
            </div>
          ) : (
            filtered.map(exercise => (
              <div
                key={exercise.id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 16,
                  padding: 18,
                }}
              >
                <h3 style={{ marginBottom: 8 }}>{exercise.name}</h3>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 6,
                    marginBottom: 12,
                  }}
                >
                  <span style={{ fontSize: '.72rem', color: 'var(--text-dim)' }}>
                    {exercise.muscleGroup || exercise.muscle_group || 'Other'}
                  </span>

                  <span style={{ fontSize: '.72rem', color: 'var(--text-dim)' }}>
                    • {exercise.equipment || 'No equipment'}
                  </span>

                  <span style={{ fontSize: '.72rem', color: 'var(--electric)' }}>
                    • {exercise.level || 'No level'}
                  </span>
                </div>

                {exercise.notes && (
                  <p
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: '.82rem',
                      lineHeight: 1.5,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 7,
                    }}
                  >
                    <Lightbulb
                      size={15}
                      style={{
                        color: 'var(--warning)',
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    />
                    <span>{exercise.notes}</span>
                  </p>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  {(exercise.youtubeUrl || exercise.youtube_url) && (
                    <a
                      href={exercise.youtubeUrl || exercise.youtube_url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        ...btn,
                        textDecoration: 'none',
                        background: 'rgba(255,0,0,.1)',
                        color: '#ff5555',
                        flex: 1,
                        textAlign: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <Video size={15} />
                      Video
                    </a>
                  )}

                  <button
                    onClick={() => openEdit(exercise)}
                    style={{
                      ...btn,
                      background: 'transparent',
                      color: 'var(--electric)',
                      border: '1px solid var(--border)',
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => deleteExercise(exercise)}
                    style={{
                      ...btn,
                      background: 'transparent',
                      color: 'var(--danger)',
                      border: '1px solid rgba(255,71,87,.25)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {modal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,.78)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
            onClick={() => setModal(null)}
          >
            <div
              onClick={event => event.stopPropagation()}
              style={{
                width: 'min(620px, 100%)',
                background: 'var(--surface2)',
                border: '1px solid var(--border-bright)',
                borderRadius: 18,
                padding: 26,
              }}
            >
              <h2 style={{ marginBottom: 18 }}>
                {modal === 'add' ? 'Add Exercise' : 'Edit Exercise'}
              </h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                }}
              >
                <input
                  style={inputS}
                  placeholder="Exercise name"
                  value={form.name}
                  onChange={set('name')}
                />

                <select
                  style={inputS}
                  value={form.muscleGroup}
                  onChange={set('muscleGroup')}
                >
                  {MUSCLES.filter(muscle => muscle !== 'All').map(muscle => (
                    <option key={muscle}>{muscle}</option>
                  ))}
                </select>

                <input
                  style={inputS}
                  placeholder="Equipment"
                  value={form.equipment}
                  onChange={set('equipment')}
                />

                <select
                  style={inputS}
                  value={form.level}
                  onChange={set('level')}
                >
                  {LEVELS.filter(level => level !== 'All').map(level => (
                    <option key={level}>{level}</option>
                  ))}
                </select>

                <input
                  style={{
                    ...inputS,
                    gridColumn: '1 / -1',
                  }}
                  placeholder="YouTube URL"
                  value={form.youtubeUrl}
                  onChange={set('youtubeUrl')}
                />

                <textarea
                  style={{
                    ...inputS,
                    minHeight: 90,
                    gridColumn: '1 / -1',
                  }}
                  placeholder="Coaching notes"
                  value={form.notes}
                  onChange={set('notes')}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                <button
                  onClick={() => setModal(null)}
                  style={{
                    ...btn,
                    flex: 1,
                    background: 'transparent',
                    color: 'var(--text)',
                    border: '1px solid var(--border)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  onClick={saveExercise}
                  disabled={saving}
                  style={{
                    ...btn,
                    flex: 2,
                    background: 'var(--electric)',
                    color: 'var(--void)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                    opacity: saving ? 0.7 : 1,
                    cursor: saving ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save to library'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashLayout>
  );
}