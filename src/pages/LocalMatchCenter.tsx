import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { deleteLocalMatch, fetchLocalMatchDetails, updateLocalMatchScore } from '../services/localApi';
import { ArrowLeft } from 'lucide-react';

const cell: React.CSSProperties = { padding: '10px 12px', textAlign: 'right', fontSize: '0.85rem' };
const headerCell: React.CSSProperties = {
  ...cell, color: '#666', fontWeight: 500, fontSize: '0.72rem',
  letterSpacing: '0.06em', textTransform: 'uppercase', padding: '8px 12px'
};

const LocalMatchCenter: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [match, setMatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [activeInning, setActiveInning] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      if (id) {
        const localData = await fetchLocalMatchDetails(id);
        setMatch(localData);
      }
      setLoading(false);
    };
    loadData();
  }, [id]);

  if (loading) return <div className="spinner" style={{ marginTop: '4rem' }} />;
  if (!match) return <div className="container" style={{ padding: '3rem', textAlign: 'center', color: '#555' }}>Match not found.</div>;

  const score0 = match.score?.[0] || { r: 0, w: 0, o: 0, inning: `${match.teams?.[0] || 'Team 1'} Inning 1` };
  const score1 = match.score?.[1] || { r: 0, w: 0, o: 0, inning: `${match.teams?.[1] || 'Team 2'} Inning 2` };
  const liveState = match.liveState || {};
  const playerScores: Record<string, any> = liveState.playerScores || {};
  const isCompleted = match.status === 'Completed';
  const events: string[] = match.events || [];
  const players = match.players || {};

  const buildResultSummary = () => {
    const t1 = match.teams?.[0] || 'Team 1';
    const t2 = match.teams?.[1] || 'Team 2';
    if (score0.r > score1.r) return `${t1} won by ${score0.r - score1.r} runs`;
    if (score1.r > score0.r) return `${t2} won by ${score1.r - score0.r} runs`;
    return `Match ended in a draw between ${t1} and ${t2}`;
  };

  const handleEndMatch = async () => {
    const summary = buildResultSummary();
    const updated = { status: 'Completed', result: summary, endedAt: new Date().toISOString() };
    const response = await updateLocalMatchScore(match._id, updated);
    setMatch({ ...match, ...response.data, ...updated });
    setResultMessage(summary);
    setShowResultModal(true);
  };

  const handleResumeMatch = async () => {
    const response = await updateLocalMatchScore(match._id, { status: 'Live', result: '', endedAt: '' });
    setMatch({ ...match, ...response.data, status: 'Live', result: '' });
  };

  const handleDeleteMatch = async () => {
    if (window.confirm(`Delete match "${match.name || 'this match'}"?`)) {
      await deleteLocalMatch(match._id);
      navigate('/');
    }
  };

  const innings = [
    { score: score0, team: match.teams?.[0] || 'Team 1', players: players.team1 || [] },
    { score: score1, team: match.teams?.[1] || 'Team 2', players: players.team2 || [] }
  ];

  const currentInning = innings[activeInning];
  const teamPlayers: string[] = currentInning.players;
  const batters = teamPlayers.filter(p => playerScores[p]).map(p => ({ name: p, ...playerScores[p] }));

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '1rem 1rem 4rem' }}>
      {/* Back */}
      <button onClick={() => navigate(-1)} style={{
        background: 'none', border: 'none', color: '#666', cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 8, margin: '1rem 0', fontSize: '0.88rem'
      }}>
        <ArrowLeft size={15} /> Back
      </button>

      {/* Header */}
      <div style={{
        background: 'rgba(18,18,18,0.85)', borderRadius: 14,
        border: '1px solid rgba(255,255,255,0.07)', padding: '1.5rem', marginBottom: 12, textAlign: 'center'
      }}>
        <div style={{ color: 'var(--color-upcoming)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6, fontWeight: 700 }}>
          LOCAL TOURNAMENT
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{match.name}</div>
        <div style={{ color: '#555', fontSize: '0.78rem' }}>{match.venue}</div>
      </div>

      {/* Live Score Board – both innings */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        {innings.map(({ team, score }, i) => {
          const rr = score.o > 0 ? (score.r / score.o).toFixed(2) : '—';
          const isActive = i === activeInning;
          return (
            <div key={i} onClick={() => setActiveInning(i)} style={{
              background: isActive ? 'rgba(200,180,140,0.07)' : 'rgba(18,18,18,0.7)',
              border: `1px solid ${isActive ? 'rgba(200,180,140,0.3)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: 12, padding: '1.2rem', cursor: 'pointer', transition: 'all 0.2s'
            }}>
              <div style={{ color: isActive ? 'var(--text-accent)' : '#555', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, fontWeight: 700 }}>
                {score.inning || `${team} Inning 1`}
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {score.r}/{score.w}
              </div>
              <div style={{ color: '#777', fontSize: '0.8rem', marginTop: 2 }}>
                ({score.o} ov) &nbsp; RR: {rr}
              </div>
            </div>
          );
        })}
      </div>

      {/* Status */}
      <div style={{ textAlign: 'center', padding: '10px', color: isCompleted ? 'var(--color-live)' : '#888', fontWeight: 600, fontSize: '0.88rem', marginBottom: 12 }}>
        {match.result || match.status}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        <button onClick={() => navigate(`/update-match/${match._id}`)} style={{
          flex: 1, padding: '0.8rem', background: 'var(--text-accent)', color: '#000',
          border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', minWidth: 120
        }}>
          {isCompleted ? 'Continue Match' : '🏏 Open Scorer'}
        </button>
        {!isCompleted ? (
          <button onClick={handleEndMatch} style={{
            flex: 1, padding: '0.8rem', background: 'rgba(245,158,11,0.15)', color: 'var(--color-upcoming)',
            border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem'
          }}>End Match</button>
        ) : (
          <button onClick={handleResumeMatch} style={{
            flex: 1, padding: '0.8rem', background: 'rgba(255,255,255,0.06)', color: '#ccc',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem'
          }}>Resume Match</button>
        )}
        <button onClick={handleDeleteMatch} style={{
          padding: '0.8rem 1rem', background: 'rgba(239,68,68,0.12)', color: '#ef4444',
          border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem'
        }}>Delete</button>
      </div>

      {/* Scorecard Section */}
      <div style={{ background: 'rgba(14,14,14,0.85)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Inning selector tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {innings.map(({ team }, i) => (
            <button key={i} onClick={() => setActiveInning(i)} style={{
              flex: 1, padding: '12px 0', background: 'none', border: 'none',
              borderBottom: i === activeInning ? '2px solid var(--color-live)' : '2px solid transparent',
              color: i === activeInning ? 'var(--text-primary)' : '#555',
              fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem', transition: 'all 0.2s'
            }}>
              {team}
            </button>
          ))}
        </div>

        {/* Score banner */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ color: 'var(--text-accent)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6, fontWeight: 700 }}>
            {currentInning.score.inning || `${currentInning.team} Inning 1`}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {currentInning.score.r}/{currentInning.score.w}
          </div>
          <div style={{ color: '#777', fontSize: '0.85rem', marginTop: 2 }}>
            ({currentInning.score.o} overs) &nbsp; RR: {currentInning.score.o > 0 ? (currentInning.score.r / currentInning.score.o).toFixed(2) : '—'}
          </div>
        </div>

        {/* Batting Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <th style={{ ...headerCell, textAlign: 'left', minWidth: 150 }}>Batting</th>
                <th style={headerCell}>R</th>
                <th style={headerCell}>B</th>
                <th style={headerCell}>4s</th>
                <th style={headerCell}>6s</th>
                <th style={headerCell}>S/R</th>
              </tr>
            </thead>
            <tbody>
              {batters.length > 0 ? batters.map((b: any, i: number) => {
                const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.00';
                const isStriker = b.name === liveState.striker;
                const isNonStriker = b.name === liveState.nonStriker;
                return (
                  <tr key={i} style={{
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: isStriker ? 'rgba(74,222,128,0.06)' : 'none'
                  }}>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ fontWeight: 500, fontSize: '0.88rem' }}>
                        {b.name}
                        {isStriker && <span style={{ color: 'var(--color-live)', fontSize: '0.62rem', marginLeft: 5 }}>★ BATTING</span>}
                        {isNonStriker && <span style={{ color: '#777', fontSize: '0.62rem', marginLeft: 5 }}>◆</span>}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#555', marginTop: 1 }}>
                        {b.out ? `▾ ${b.dismissal || 'out'}` : 'not out'}
                      </div>
                    </td>
                    <td style={{ ...cell, fontWeight: 700, color: b.runs >= 50 ? 'var(--text-accent)' : 'var(--text-primary)' }}>{b.runs ?? 0}</td>
                    <td style={{ ...cell, color: '#888' }}>{b.balls ?? 0}</td>
                    <td style={{ ...cell, color: '#888' }}>{b.fours ?? 0}</td>
                    <td style={{ ...cell, color: '#888' }}>{b.sixes ?? 0}</td>
                    <td style={{ ...cell, color: '#888' }}>{sr}</td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#444' }}>
                    {liveState.striker
                      ? `On crease: ${liveState.striker} & ${liveState.nonStriker || '—'}`
                      : 'Batting data will appear once the match begins.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Current bowler */}
        {liveState.bowler && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '12px 20px' }}>
            <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Bowling</div>
            <div style={{ color: '#888', fontSize: '0.86rem' }}>
              <strong style={{ color: '#bbb' }}>{liveState.bowler}</strong>
              {liveState.bowlerStats && (
                <span style={{ color: '#555' }}> — {liveState.bowlerStats.overs ?? 0} ov, {liveState.bowlerStats.runs ?? 0} R, {liveState.bowlerStats.wickets ?? 0} W</span>
              )}
            </div>
          </div>
        )}

        {/* Last event */}
        {liveState.lastEvent && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', padding: '8px 20px', color: '#555', fontSize: '0.8rem' }}>
            Last: <span style={{ color: '#777' }}>{liveState.lastEvent}</span>
          </div>
        )}

        {/* Recent ball-by-ball */}
        {events.length > 0 && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '12px 20px' }}>
            <div style={{ fontSize: '0.7rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              Recent Ball-by-Ball
            </div>
            {events.slice(-8).reverse().map((ev: string, i: number) => (
              <div key={i} style={{ color: '#666', fontSize: '0.82rem', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                {ev}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Result Modal */}
      {showResultModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000 }}>
          <div style={{ background: '#111', padding: '2rem', borderRadius: 14, maxWidth: 420, width: '100%', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '2rem', marginBottom: 12 }}>🏆</div>
            <h3 style={{ marginBottom: 8, color: 'var(--text-primary)', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.05em' }}>Match Ended</h3>
            <p style={{ color: '#888', marginBottom: 20, fontSize: '0.95rem' }}>{resultMessage}</p>
            <button onClick={() => setShowResultModal(false)} style={{
              padding: '0.8rem 2rem', background: 'var(--text-accent)', color: '#000',
              border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700
            }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocalMatchCenter;
