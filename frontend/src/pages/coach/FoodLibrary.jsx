import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search as SearchIcon,
  Pencil,
  Trash2,
  Save,
  X,
} from 'lucide-react';

import { DashLayout } from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
  'All',
  'Protein',
  'Carbs',
  'Fats',
  'Vegetables',
  'Fruits',
  'Dairy',
  'Other',
];

const emptyFood = () => ({
  name: '',
  category: 'Protein',
  servingSize: '100g',
  calories: '',
  proteinG: '',
  carbsG: '',
  fatG: '',
  notes: '',
});

export default function FoodLibrary() {
  const { authFetch } = useAuth();

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyFood());
  const [saving, setSaving] = useState(false);

  const loadFoods = async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();

      if (catFilter !== 'All') {
        params.set('category', catFilter);
      }

      if (search.trim()) {
        params.set('q', search.trim());
      }

      const data = await authFetch(
        `/foods${params.toString() ? `?${params}` : ''}`
      );

      setFoods(data);
    } catch (err) {
      setError(err.message || 'Failed to load foods');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, [catFilter]);

  const filteredFoods = useMemo(
    () =>
      foods.filter(food =>
        food.name.toLowerCase().includes(search.toLowerCase())
      ),
    [foods, search]
  );

  const set = key => event => {
    setForm(prev => ({
      ...prev,
      [key]: event.target.value,
    }));
  };

  const openAdd = () => {
    setForm(emptyFood());
    setModal('add');
  };

  const openEdit = food => {
    setForm({
      name: food.name || '',
      category: food.category || 'Other',
      servingSize: food.servingSize || food.serving_size || '',
      calories: food.calories ?? '',
      proteinG: food.proteinG ?? food.protein_g ?? '',
      carbsG: food.carbsG ?? food.carbs_g ?? '',
      fatG: food.fatG ?? food.fat_g ?? '',
      notes: food.notes || '',
    });

    setModal(food);
  };

  const saveFood = async () => {
    if (!form.name.trim()) {
      setError('Food name is required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        ...form,
        calories: form.calories === '' ? null : Number(form.calories),
        proteinG: form.proteinG === '' ? null : Number(form.proteinG),
        carbsG: form.carbsG === '' ? null : Number(form.carbsG),
        fatG: form.fatG === '' ? null : Number(form.fatG),
      };

      if (modal === 'add') {
        await authFetch('/foods', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } else {
        await authFetch(`/foods/${modal.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      }

      setModal(null);
      await loadFoods();
    } catch (err) {
      setError(err.message || 'Could not save food');
    } finally {
      setSaving(false);
    }
  };

  const deleteFood = async food => {
    if (!window.confirm(`Delete ${food.name}?`)) return;

    try {
      await authFetch(`/foods/${food.id}`, {
        method: 'DELETE',
      });

      await loadFoods();
    } catch (err) {
      setError(err.message || 'Could not delete food');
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
              FOOD <span style={{ color: 'var(--neon)' }}>LIBRARY</span>
            </h1>

            <p style={{ color: 'var(--text-dim)' }}>
              {foods.length} foods from library
            </p>
          </div>

          <button
            onClick={openAdd}
            style={{
              ...btn,
              background: 'var(--neon)',
              color: 'var(--void)',
              height: 44,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Plus size={17} />
            Add Food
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
              onKeyDown={event => event.key === 'Enter' && loadFoods()}
              placeholder="Search foods..."
              style={{
                ...inputS,
                paddingLeft: 38,
              }}
            />
          </div>

          <select
            value={catFilter}
            onChange={event => setCatFilter(event.target.value)}
            style={{
              ...inputS,
              width: 180,
            }}
          >
            {CATEGORIES.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <button
            onClick={loadFoods}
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
            background: 'var(--surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr .7fr .7fr .7fr .7fr 120px',
              gap: 10,
              padding: '12px 16px',
              color: 'var(--text-muted)',
              fontSize: '.72rem',
              fontWeight: 800,
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <span>FOOD</span>
            <span>CATEGORY</span>
            <span>SERVING</span>
            <span>KCAL</span>
            <span>PRO</span>
            <span>CARBS</span>
            <span>FAT</span>
            <span></span>
          </div>

          {loading ? (
            <div style={{ padding: 28, color: 'var(--text-dim)' }}>
              Loading foods...
            </div>
          ) : filteredFoods.length === 0 ? (
            <div style={{ padding: 28, color: 'var(--text-dim)' }}>
              No foods found. Add foods to library.
            </div>
          ) : (
            filteredFoods.map(food => (
              <div
                key={food.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr .7fr .7fr .7fr .7fr 120px',
                  gap: 10,
                  alignItems: 'center',
                  padding: '14px 16px',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <strong>{food.name}</strong>

                  {food.notes && (
                    <div
                      style={{
                        color: 'var(--text-muted)',
                        fontSize: '.75rem',
                        marginTop: 3,
                      }}
                    >
                      {food.notes}
                    </div>
                  )}
                </div>

                <span>{food.category}</span>
                <span>{food.servingSize || food.serving_size || '-'}</span>
                <span>{food.calories ?? '-'}</span>
                <span>{food.proteinG ?? food.protein_g ?? '-'}</span>
                <span>{food.carbsG ?? food.carbs_g ?? '-'}</span>
                <span>{food.fatG ?? food.fat_g ?? '-'}</span>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => openEdit(food)}
                    style={{
                      ...btn,
                      padding: '7px 9px',
                      background: 'transparent',
                      color: 'var(--electric)',
                      border: '1px solid var(--border)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={() => deleteFood(food)}
                    style={{
                      ...btn,
                      padding: '7px 9px',
                      background: 'transparent',
                      color: 'var(--danger)',
                      border: '1px solid rgba(255,71,87,.25)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Trash2 size={14} />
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
                {modal === 'add' ? 'Add Food' : 'Edit Food'}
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
                  placeholder="Food name"
                  value={form.name}
                  onChange={set('name')}
                />

                <select
                  style={inputS}
                  value={form.category}
                  onChange={set('category')}
                >
                  {CATEGORIES.filter(category => category !== 'All').map(
                    category => (
                      <option key={category}>{category}</option>
                    )
                  )}
                </select>

                <input
                  style={inputS}
                  placeholder="Serving size, e.g. 100g"
                  value={form.servingSize}
                  onChange={set('servingSize')}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Calories"
                  value={form.calories}
                  onChange={set('calories')}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Protein g"
                  value={form.proteinG}
                  onChange={set('proteinG')}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Carbs g"
                  value={form.carbsG}
                  onChange={set('carbsG')}
                />

                <input
                  style={inputS}
                  type="number"
                  placeholder="Fat g"
                  value={form.fatG}
                  onChange={set('fatG')}
                />

                <textarea
                  style={{
                    ...inputS,
                    minHeight: 80,
                  }}
                  placeholder="Notes"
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
                  onClick={saveFood}
                  disabled={saving}
                  style={{
                    ...btn,
                    flex: 2,
                    background: 'var(--neon)',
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