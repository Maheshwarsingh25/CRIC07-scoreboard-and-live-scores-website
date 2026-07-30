import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchLocalMatchDetails, updateLocalMatchScore } from '../services/localApi';

const UpdateMatch: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<any>(null);
  const [currentInning, setCurrentInning] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showBowlerModal, setShowBowlerModal] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    loadMatch();
  }, [id]);

  const loadMatch = async () => {
    if (id) {
      const data = await fetchLocalMatchDetails(id);
      if (data) {
        const normalized = {
          ...data,
          liveState: {
            currentInning: data.liveState?.currentInning ?? 0,
            striker: data.liveState?.striker || '',
            nonStriker: data.liveState?.nonStriker || '',
            bowler: data.liveState?.bowler || '',
            lastEvent: data.liveState?.lastEvent || 'Match created',
            playerScores: data.liveState?.playerScores || {},
          },
          events: data.events || ['Match created'],
        };
        setMatch(normalized);
        setCurrentInning(normalized.liveState.currentInning ?? 0);
      }
    }
  };

  const handleUpdate = async (runs: number, isWicket: boolean, label: string) => {
    if (!match) return;

    setHistory((prev) => [...prev, JSON.parse(JSON.stringify(match))]);

    const newScore = [...(match.score || [])];
    const inningIndex = currentInning;
    newScore[inningIndex].r += runs;
    if (isWicket) newScore[inningIndex].w += 1;

    const currentOvers = newScore[inningIndex].o;
    const wholeOvers = Math.floor(currentOvers);
    const balls = Math.round((currentOvers - wholeOvers) * 10);

    const isExtra = label.includes('Wide') || label.includes('No-Ball');
    let isOverComplete = false;

    if (!isExtra) {
      if (balls === 5) {
        newScore[inningIndex].o = wholeOvers + 1.0;
        isOverComplete = true;
      } else {
        newScore[inningIndex].o = Math.round((currentOvers + 0.1) * 10) / 10;
      }
    }

    const liveState = match.liveState || {};
    const battingTeam = match.teams?.[inningIndex];
    const bowlingTeam = match.teams?.[inningIndex === 0 ? 1 : 0];
    const battingPlayers = match.players?.[battingTeam] || [];
    const bowlingPlayers = match.players?.[bowlingTeam] || [];

    let striker = liveState.striker || battingPlayers[0] || '';
    let nonStriker = liveState.nonStriker || battingPlayers[1] || '';

    // Update Player Scores
    const playerScores = { ...(liveState.playerScores || {}) };
    if (!playerScores[striker]) playerScores[striker] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
    if (!playerScores[nonStriker]) playerScores[nonStriker] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
    
    if (!isExtra && !isWicket) {
      playerScores[striker].balls += 1;
      playerScores[striker].runs += runs;
      if (runs === 4) playerScores[striker].fours += 1;
      if (runs === 6) playerScores[striker].sixes += 1;
    } else if (isWicket) {
      playerScores[striker].balls += 1;
    }

    if (runs % 2 !== 0) {
      [striker, nonStriker] = [nonStriker, striker];
    }
    
    if (isOverComplete) {
      // Rotate strike at the end of the over
      [striker, nonStriker] = [nonStriker, striker];
      setShowBowlerModal(true);
    }

    if (isWicket) {
      const replacement = battingPlayers.find((player: string) => player !== striker && player !== nonStriker) || striker;
      striker = replacement;
    }

    const updatedLiveState = {
      ...liveState,
      striker,
      nonStriker,
      playerScores,
      bowler: isOverComplete ? '' : (liveState.bowler || bowlingPlayers[0] || ''),
      currentInning: inningIndex,
      lastEvent: `${label} for ${runs}${isWicket ? ' • wicket' : ''}`,
    };

    const updatedEvents = [...(match.events || []), updatedLiveState.lastEvent].slice(-8);
    const updated = { ...match, score: newScore, liveState: updatedLiveState, events: updatedEvents };

    setMatch(updated);
    await updateLocalMatchScore(match._id, { score: newScore, liveState: updatedLiveState, events: updatedEvents });
  };

  const updatePlayerSelection = async (field: 'striker' | 'nonStriker' | 'bowler', value: string) => {
    if (!match) return;
    const updatedLiveState = { ...(match.liveState || {}), [field]: value };
    const updated = { ...match, liveState: updatedLiveState };
    setMatch(updated);
    await updateLocalMatchScore(match._id, { liveState: updatedLiveState });
  };

  const buildResultSummary = () => {
    const score0 = match?.score?.[0] || { r: 0, w: 0, o: 0 };
    const score1 = match?.score?.[1] || { r: 0, w: 0, o: 0 };
    const team1 = match?.teams?.[0] || 'Team 1';
    const team2 = match?.teams?.[1] || 'Team 2';
    if (score0.r > score1.r) return `${team1} won by ${score0.r - score1.r} runs`;
    if (score1.r > score0.r) return `${team2} won by ${score1.r - score0.r} runs`;
    return `Match ended in a draw between ${team1} and ${team2}`;
  };

  const handleEndMatch = async () => {
    if (!match) return;
    const summary = buildResultSummary();
    const response = await updateLocalMatchScore(match._id, { status: 'Completed', result: summary, endedAt: new Date().toISOString() });
    setMatch({ ...match, ...response.data, status: 'Completed', result: summary });
    setResultMessage(summary);
    setShowResultModal(true);
  };

  const handleResumeMatch = async () => {
    if (!match) return;
    const response = await updateLocalMatchScore(match._id, { status: 'Live', result: '', endedAt: '' });
    setMatch({ ...match, ...response.data, status: 'Live', result: '' });
  };

  const handleUndoLastBall = async () => {
    if (!match || history.length === 0) return;
    const previousState = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    const updated = {
      ...match,
      ...previousState,
      score: previousState.score || match.score,
      liveState: previousState.liveState || match.liveState,
      events: previousState.events || match.events,
      status: previousState.status || match.status,
      result: previousState.result || match.result,
      endedAt: previousState.endedAt || match.endedAt,
    };
    setMatch(updated);
    await updateLocalMatchScore(match._id, {
      score: updated.score,
      liveState: updated.liveState,
      events: updated.events,
      status: updated.status,
      result: updated.result,
      endedAt: updated.endedAt,
    });
  };

  if (!match) return <div className="container" style={{ padding: '2rem' }}>Loading updater...</div>;

  const currentScore = match.score?.[currentInning] || { r: 0, w: 0, o: 0 };
  const battingTeam = match.teams?.[currentInning] || 'Team';
  const bowlingTeam = match.teams?.[currentInning === 0 ? 1 : 0] || 'Team';
  const battingPlayers = match.players?.[battingTeam] || [];
  const bowlingPlayers = match.players?.[bowlingTeam] || [];

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Update Match: {match.name}</h1>
        <button onClick={() => navigate(`/local-match/${match._id}`)} style={{ padding: '0.5rem 1rem', background: 'var(--text-accent)', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          View Public Scorecard
        </button>
      </div>

      <div style={{ backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: '8px', marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem', color: 'var(--color-live)' }}>LIVE CONTROL PANEL</h2>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button onClick={() => setCurrentInning(0)} style={{ ...inningButtonStyle, background: currentInning === 0 ? 'var(--border-color)' : 'transparent' }}>
            {match.teams?.[0] || 'Team 1'} Inning
          </button>
          <button onClick={() => setCurrentInning(1)} style={{ ...inningButtonStyle, background: currentInning === 1 ? 'var(--border-color)' : 'transparent' }}>
            {match.teams?.[1] || 'Team 2'} Inning
          </button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Current Score ({battingTeam})</div>
          <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{currentScore.r} / {currentScore.w}</div>
          <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Overs: {currentScore.o}</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Striker 🏏</div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{match.liveState?.striker || 'N/A'}</div>
            <div style={{ fontSize: '1.1rem', color: 'var(--color-live)' }}>
              {match.liveState?.playerScores?.[match.liveState?.striker]?.runs || 0} ({match.liveState?.playerScores?.[match.liveState?.striker]?.balls || 0})
            </div>
          </div>
          <div style={{ width: '1px', background: 'var(--border-color)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Non-Striker</div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{match.liveState?.nonStriker || 'N/A'}</div>
            <div style={{ fontSize: '1.1rem' }}>
              {match.liveState?.playerScores?.[match.liveState?.nonStriker]?.runs || 0} ({match.liveState?.playerScores?.[match.liveState?.nonStriker]?.balls || 0})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(`/local-match/${match._id}`)} style={{ padding: '0.7rem 1rem', background: 'var(--bg-main)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '6px', cursor: 'pointer' }}>
            View Match Page
          </button>
          {match.status === 'Completed' ? (
            <button onClick={handleResumeMatch} style={{ padding: '0.7rem 1rem', background: 'var(--border-color)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Resume Match
            </button>
          ) : (
            <button onClick={handleEndMatch} style={{ padding: '0.7rem 1rem', background: 'var(--color-upcoming)', color: 'black', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              End Match
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
          <div className="flex gap-4">
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Striker</label>
              <select value={match.liveState?.striker || ''} onChange={(e) => updatePlayerSelection('striker', e.target.value)} style={selectStyle}>
                <option value="">Select striker</option>
                {battingPlayers.map((player: string) => <option key={player} value={player}>{player}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Non-Striker</label>
              <select value={match.liveState?.nonStriker || ''} onChange={(e) => updatePlayerSelection('nonStriker', e.target.value)} style={selectStyle}>
                <option value="">Select non-striker</option>
                {battingPlayers.map((player: string) => <option key={player} value={player}>{player}</option>)}
              </select>
            </div>
          </div>
          <div style={{ maxWidth: '280px' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Bowler</label>
            <select value={match.liveState?.bowler || ''} onChange={(e) => updatePlayerSelection('bowler', e.target.value)} style={selectStyle}>
              <option value="">Select bowler</option>
              {bowlingPlayers.map((player: string) => <option key={player} value={player}>{player}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <button onClick={handleUndoLastBall} disabled={history.length === 0 || match.status === 'Completed'} style={{ padding: '0.7rem 1rem', background: 'var(--bg-main)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '6px', cursor: history.length === 0 || match.status === 'Completed' ? 'not-allowed' : 'pointer', opacity: history.length === 0 || match.status === 'Completed' ? 0.6 : 1 }}>
            Undo Last Ball
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '1rem' }}>
          <button onClick={() => handleUpdate(0, false, 'Dot ball')} style={{ ...btnStyle, opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>Dot Ball</button>
          <button onClick={() => handleUpdate(1, false, 'Single')} style={{ ...btnStyle, opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>1 Run</button>
          <button onClick={() => handleUpdate(2, false, 'Two')} style={{ ...btnStyle, opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>2 Runs</button>
          <button onClick={() => handleUpdate(3, false, 'Three')} style={{ ...btnStyle, opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>3 Runs</button>
          <button onClick={() => handleUpdate(4, false, 'Boundary')} style={{ ...btnStyle, color: '#4ade80', opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>4 - Boundary</button>
          <button onClick={() => handleUpdate(6, false, 'Six')} style={{ ...btnStyle, color: '#60a5fa', opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>6 - Six</button>
          <button onClick={() => handleUpdate(0, true, 'Wicket')} style={{ ...btnStyle, background: 'var(--color-upcoming)', color: 'black', opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>Wicket</button>
          <button onClick={() => handleUpdate(1, false, 'Wide')} style={{ ...btnStyle, background: 'var(--bg-main)', color: '#fbbf24', opacity: match.status === 'Completed' ? 0.6 : 1 }} disabled={match.status === 'Completed'}>Wide/No-Ball</button>
        </div>
      </div>

      {showResultModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000 }}>
          <div className="animate-slide-up" style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '10px', maxWidth: '420px', width: '100%', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
            <h3 style={{ marginBottom: '0.8rem', color: 'var(--text-primary)' }}>Match Ended</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{resultMessage}</p>
            <button onClick={() => setShowResultModal(false)} style={{ padding: '0.8rem 1rem', background: 'var(--text-accent)', color: 'var(--bg-main)', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              Close
            </button>
          </div>
        </div>
      )}

      {showBowlerModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
          <div className="animate-slide-up" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '12px', maxWidth: '420px', width: '100%', textAlign: 'center', border: '1px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.7)' }}>
            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1.5rem' }}>Over Complete!</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Please select the next bowler.</p>
            
            <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>New Bowler</label>
              <select 
                value={match.liveState?.bowler || ''} 
                onChange={(e) => updatePlayerSelection('bowler', e.target.value)} 
                style={{...selectStyle, padding: '1rem', fontSize: '1.1rem'}}
              >
                <option value="" disabled>Select bowler</option>
                {bowlingPlayers.map((player: string) => <option key={player} value={player}>{player}</option>)}
              </select>
            </div>
            
            <button 
              onClick={() => {
                if(match.liveState?.bowler) {
                  setShowBowlerModal(false);
                } else {
                  alert('Please select a bowler first.');
                }
              }} 
              style={{ width: '100%', padding: '1rem', background: 'var(--text-accent)', color: 'var(--bg-main)', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}>
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const btnStyle: React.CSSProperties = {
  padding: '1.2rem',
  fontSize: '1rem',
  fontWeight: 'bold',
  background: 'var(--bg-main)',
  border: '1px solid var(--border-color)',
  color: 'white',
  borderRadius: '8px',
  cursor: 'pointer',
};

const inningButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '1rem',
  border: '1px solid var(--border-color)',
  color: 'white',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.8rem',
  borderRadius: '4px',
  border: '1px solid var(--border-color)',
  background: 'var(--bg-main)',
  color: 'white',
};

export default UpdateMatch;
