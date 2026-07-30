import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createLocalMatch } from '../services/localApi';

const CreateMatch: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    venue: '',
    team1: '',
    team2: '',
    date: new Date().toISOString().split('T')[0],
    tossWinner: '',
    tossChoice: 'Batting',
    team1Players: '',
    team2Players: '',
    striker: '',
    nonStriker: '',
    bowler: '',
    overs: '20',
  });

  const parsePlayers = (value: string) => value.split(',').map((name) => name.trim()).filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const team1Players = parsePlayers(formData.team1Players);
    const team2Players = parsePlayers(formData.team2Players);
    const battingFirst = formData.tossChoice === 'Batting' ? formData.tossWinner : formData.tossWinner === formData.team1 ? formData.team2 : formData.team1;
    const battingFirstIndex = battingFirst === formData.team1 ? 0 : 1;

    const payload = {
      date: formData.date,
      name: formData.name,
      venue: formData.venue,
      teams: [formData.team1, formData.team2],
      tossWinner: formData.tossWinner,
      tossChoice: formData.tossChoice,
      matchType: 'Local Tournament',
      overs: Number(formData.overs) || 20,
      players: {
        [formData.team1]: team1Players,
        [formData.team2]: team2Players,
      },
      liveState: {
        currentInning: battingFirstIndex,
        striker: formData.striker || team1Players[0] || '',
        nonStriker: formData.nonStriker || team1Players[1] || '',
        bowler: formData.bowler || team2Players[0] || '',
        lastEvent: 'Match created',
      },
      events: ['Match created'],
    };

    const res = await createLocalMatch(payload);
    if (res && res.data) {
      navigate(`/update-match/${res.data._id}`);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '720px' }}>
      <h1 style={{ marginBottom: '1.5rem', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Create Your Own Match</h1>
      <form onSubmit={handleSubmit} className="animate-slide-up" style={{ backgroundColor: 'rgba(48, 49, 52, 0.7)', backdropFilter: 'blur(12px)', padding: '2.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Tournament / Match Name</label>
          <input type="text" required style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Venue</label>
          <input type="text" required style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, venue: e.target.value }))} />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Date</label>
          <input type="date" required style={inputStyle} value={formData.date} onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))} />
        </div>

        <div className="flex gap-4" style={{ marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Team 1 Name</label>
            <input type="text" required style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, team1: e.target.value }))} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Team 2 Name</label>
            <input type="text" required style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, team2: e.target.value }))} />
          </div>
        </div>

        <div className="flex gap-4" style={{ marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Team 1 Players</label>
            <textarea rows={3} placeholder="Virat, Rohit, Shreyas" style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, team1Players: e.target.value }))} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Team 2 Players</label>
            <textarea rows={3} placeholder="Smith, Warner, Maxwell" style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, team2Players: e.target.value }))} />
          </div>
        </div>

        <div className="flex gap-4" style={{ marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Striker</label>
            <input type="text" style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, striker: e.target.value }))} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Non-Striker</label>
            <input type="text" style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, nonStriker: e.target.value }))} />
          </div>
        </div>

        <div className="flex gap-4" style={{ marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Bowler</label>
            <input type="text" style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, bowler: e.target.value }))} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Overs</label>
            <input type="number" min="1" style={inputStyle} value={formData.overs} onChange={(e) => setFormData((prev) => ({ ...prev, overs: e.target.value }))} />
          </div>
        </div>

        <div className="flex gap-4" style={{ marginBottom: '2rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Toss Winner</label>
            <select required style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, tossWinner: e.target.value }))}>
              <option value="">Select Team</option>
              {formData.team1 && <option value={formData.team1}>{formData.team1}</option>}
              {formData.team2 && <option value={formData.team2}>{formData.team2}</option>}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Elected to</label>
            <select style={inputStyle} onChange={(e) => setFormData((prev) => ({ ...prev, tossChoice: e.target.value }))}>
              <option value="Batting">Bat</option>
              <option value="Bowling">Bowl</option>
            </select>
          </div>
        </div>

        <button type="submit" style={{ width: '100%', padding: '1rem', background: 'var(--text-accent)', color: 'var(--bg-main)', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Create Match & Open Scorer
        </button>
      </form>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.8rem',
  borderRadius: '4px',
  border: '1px solid var(--border-color)',
  background: 'var(--bg-main)',
  color: 'white',
  resize: 'vertical',
};

export default CreateMatch;
