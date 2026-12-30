import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { fetchCandidates, fetchParties } from '../redux/candidateSlice';
import {
  fetchThemes,
  updateCandidateTheme,
  setLocalTheme,
  selectThemeForCandidate,
  DEFAULT_THEME,
} from '../redux/themeSlice';
import { cardStyle, headerStyle, badgeStyle } from '../utils/themeStyle';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { list } = useSelector((s) => s.candidates);
  const { savingId, error } = useSelector((s) => s.theme);
  const [tab, setTab] = useState('theme');

  useEffect(() => {
    dispatch(fetchCandidates());
    dispatch(fetchParties());
    dispatch(fetchThemes());
  }, [dispatch]);

  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      <div className="admin-tabs">
        <button className={tab === 'theme' ? 'active' : ''} onClick={() => setTab('theme')}>
          Themes
        </button>
        <button className={tab === 'parties' ? 'active' : ''} onClick={() => setTab('parties')}>
          Parties
        </button>
        <button className={tab === 'candidates' ? 'active' : ''} onClick={() => setTab('candidates')}>
          Candidates
        </button>
        <button className={tab === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}>
          Settings
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {tab === 'theme' && <ThemeEditor candidates={list} savingId={savingId} />}
      {tab === 'parties' && <PartiesPanel />}
      {tab === 'candidates' && <CandidatesPanel />}
      {tab === 'settings' && <SettingsPanel />}
    </div>
  );
}

/* -------- THEME EDITOR -------- */

function ThemeEditor({ candidates, savingId }) {
  if (!candidates.length) return <p>No candidates yet. Add candidates first.</p>;
  return (
    <div className="theme-editor-list">
      {candidates.map((c) => (
        <CandidateThemeForm key={c._id} candidate={c} saving={savingId === c._id} />
      ))}
    </div>
  );
}

function CandidateThemeForm({ candidate, saving }) {
  const dispatch = useDispatch();
  const current = useSelector(selectThemeForCandidate(candidate._id));
  const [form, setForm] = useState({ ...DEFAULT_THEME, ...current });

  useEffect(() => {
    setForm({ ...DEFAULT_THEME, ...current });
  }, [current]);

  const update = (key, value) => {
    const next = { ...form, [key]: value };
    setForm(next);
    dispatch(setLocalTheme({ candidateId: candidate._id, theme: next }));
  };

  const save = () => {
    dispatch(updateCandidateTheme({ candidateId: candidate._id, theme: form }));
  };

  return (
    <div className="theme-form-row">
      <div className="theme-preview" style={cardStyle(form)}>
        <div style={headerStyle(form)} className="themed-card-header">
          <div>
            <strong>{candidate.name}</strong>
            <div>
              <span style={badgeStyle(form)}>
                {candidate.party?.name || 'Independent'}
              </span>
            </div>
          </div>
        </div>
        <div className="themed-card-body">
          <p style={{ margin: 0, fontSize: 13 }}>Preview of {candidate.name}'s card</p>
        </div>
      </div>

      <div className="theme-controls">
        <h4>{candidate.name}</h4>
        <label>
          Primary
          <input type="color" value={form.primary} onChange={(e) => update('primary', e.target.value)} />
        </label>
        <label>
          Secondary
          <input type="color" value={form.secondary} onChange={(e) => update('secondary', e.target.value)} />
        </label>
        <label>
          Accent
          <input type="color" value={form.accent} onChange={(e) => update('accent', e.target.value)} />
        </label>
        <label>
          Text
          <input type="color" value={form.text} onChange={(e) => update('text', e.target.value)} />
        </label>
        <label>
          Card Background
          <input type="color" value={form.cardBg} onChange={(e) => update('cardBg', e.target.value)} />
        </label>
        <label>
          Gradient (optional)
          <input
            type="text"
            placeholder="linear-gradient(135deg,#111,#333)"
            value={form.gradient}
            onChange={(e) => update('gradient', e.target.value)}
          />
        </label>
        <button className="btn" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save Theme'}
        </button>
      </div>
    </div>
  );
}

/* -------- PARTIES PANEL -------- */

function PartiesPanel() {
  const dispatch = useDispatch();
  const { parties } = useSelector((s) => s.candidates);
  const [form, setForm] = useState({ name: '', symbol: '', color: '#3b82f6', founded: '', description: '' });
  const [msg, setMsg] = useState('');

  const create = async (e) => {
    e.preventDefault();
    try {
      await api.post('/parties', form);
      setMsg('Party created!');
      setForm({ name: '', symbol: '', color: '#3b82f6', founded: '', description: '' });
      dispatch(fetchParties());
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/parties/${id}`);
      dispatch(fetchParties());
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="panel">
      <h3>Parties</h3>
      {msg && <div className="alert info">{msg}</div>}
      <form onSubmit={create} className="inline-form">
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Symbol" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} />
        <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
        <input placeholder="Founded" value={form.founded} onChange={(e) => setForm({ ...form, founded: e.target.value })} />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn" type="submit">Add Party</button>
      </form>
      <ul className="item-list">
        {parties.map((p) => (
          <li key={p._id}>
            <span style={{ color: p.color, fontWeight: 700 }}>●</span> {p.name} ({p.symbol || '—'})
            <button className="btn btn-small btn-danger" onClick={() => remove(p._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------- CANDIDATES PANEL (wider, 2-col form) -------- */

function CandidatesPanel() {
  const dispatch = useDispatch();
  const { list, parties } = useSelector((s) => s.candidates);
  const [form, setForm] = useState({
    name: '', party: '', isIndependent: false, age: '', photoUrl: '',
    background: '', agenda: '', education: '', experience: '',
    mainPoints: '', promises: '',
  });
  const [msg, setMsg] = useState('');

  const create = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        party: form.isIndependent ? null : form.party || null,
        isIndependent: form.isIndependent,
        age: form.age ? Number(form.age) : undefined,
        photoUrl: form.photoUrl,
        background: form.background,
        agenda: form.agenda,
        education: form.education.split('\n').filter(Boolean),
        experience: form.experience.split('\n').filter(Boolean),
        mainPoints: form.mainPoints.split('\n').filter(Boolean),
        promises: form.promises.split('\n').filter(Boolean),
      };
      await api.post('/candidates', payload);
      setMsg('Candidate created!');
      setForm({
        name: '', party: '', isIndependent: false, age: '', photoUrl: '',
        background: '', agenda: '', education: '', experience: '',
        mainPoints: '', promises: '',
      });
      dispatch(fetchCandidates());
      dispatch(fetchThemes());
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/candidates/${id}`);
      dispatch(fetchCandidates());
      dispatch(fetchThemes());
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="panel wide-panel">
      <h3>Candidates</h3>
      {msg && <div className="alert info">{msg}</div>}

      <form onSubmit={create} className="candidate-form">
        <div className="form-col">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <label className="check-row">
            <input
              type="checkbox"
              checked={form.isIndependent}
              onChange={(e) => setForm({ ...form, isIndependent: e.target.checked })}
            />
            Independent
          </label>
          {!form.isIndependent && (
            <select
              value={form.party}
              onChange={(e) => setForm({ ...form, party: e.target.value })}
              required
            >
              <option value="">Select party</option>
              {parties.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          )}
          <input
            placeholder="Age"
            type="number"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
          />
          <input
            placeholder="Photo URL"
            value={form.photoUrl}
            onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
          />
          <input
            placeholder="Background"
            value={form.background}
            onChange={(e) => setForm({ ...form, background: e.target.value })}
          />
          <textarea
            placeholder="Education (one per line)"
            value={form.education}
            onChange={(e) => setForm({ ...form, education: e.target.value })}
          />
          <textarea
            placeholder="Experience (one per line)"
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
          />
        </div>

        <div className="form-col">
          <textarea
            placeholder="Agenda"
            value={form.agenda}
            onChange={(e) => setForm({ ...form, agenda: e.target.value })}
          />
          <textarea
            placeholder="Main points (one per line)"
            value={form.mainPoints}
            onChange={(e) => setForm({ ...form, mainPoints: e.target.value })}
          />
          <textarea
            placeholder="Promises (one per line)"
            value={form.promises}
            onChange={(e) => setForm({ ...form, promises: e.target.value })}
          />
          <button className="btn" type="submit">Add Candidate</button>
        </div>
      </form>

      <ul className="item-list">
        {list.map((c) => (
          <li key={c._id}>
            <strong>{c.name}</strong> — {c.isIndependent ? 'Independent' : c.party?.name || 'No Party'}
            <button className="btn btn-small btn-danger" onClick={() => remove(c._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------- SETTINGS PANEL -------- */

function SettingsPanel() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then((r) => setSettings(r.data));
  }, []);

  const toggleVoting = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/admin/settings', {
        votingOpen: !settings.votingOpen,
      });
      setSettings(data);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <p>Loading settings...</p>;

  return (
    <div className="settings-panel">
      <h3>Election Settings</h3>
      <p>
        Voting is currently:{' '}
        <strong style={{ color: settings.votingOpen ? '#16a34a' : '#dc2626' }}>
          {settings.votingOpen ? 'OPEN' : 'CLOSED'}
        </strong>
      </p>
      <button className="btn" onClick={toggleVoting} disabled={saving}>
        {settings.votingOpen ? 'Stop Voting' : 'Start Voting'}
      </button>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: 10 }}>
        When voting is stopped, users cannot cast new votes. Results remain visible on the Results page.
      </p>
    </div>
  );
}