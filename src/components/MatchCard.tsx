import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { MatchInfo } from '../services/api';
import { deleteLocalMatch, updateLocalMatchScore } from '../services/localApi';

interface Props {
  match: MatchInfo;
}

// Static win-rate data for Top-10 ICC teams (based on recent 5-year averages across formats)
const WIN_PERCENT: Record<string, number> = {
  IND: 68, INDIA: 68,
  AUS: 65, AUSTRALIA: 65,
  ENG: 60, ENGLAND: 60,
  PAK: 55, PAKISTAN: 55,
  RSA: 58, 'SOUTH AFRICA': 58,
  NZ: 57, 'NEW ZEALAND': 57,
  WI: 45, 'WEST INDIES': 45,
  SL: 47, 'SRI LANKA': 47,
  BAN: 42, BANGLADESH: 42,
  AFG: 50, AFGHANISTAN: 50,
  ZIM: 33, ZIMBABWE: 33,
  IRE: 38, IRELAND: 38,
};

function getWinPct(teamName: string, shortname: string): number | null {
  const key = (shortname || '').toUpperCase();
  const nameKey = (teamName || '').toUpperCase();
  return WIN_PERCENT[key] ?? WIN_PERCENT[nameKey] ?? null;
}

const MatchCard: React.FC<Props> = ({ match }) => {
  const [isEnded, setIsEnded] = useState((match as any).status === 'Completed');
  const [showSummary, setShowSummary] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [expanded, setExpanded] = useState(false);

  const isLocal = (match as any).isLocal;
  const matchId = (match as any)._id || match.id;
  const statusLower = String(match.status || '').toLowerCase();
  const isCompleted = Boolean((match as any).matchWinner) || statusLower.includes('won') || statusLower.includes('completed') || Boolean((match as any).result);
  const isLive = statusLower.includes('live') || statusLower.includes('need') || (match.score && match.score.length > 0 && !isCompleted);

  const renderTeamScore = (teamName: string, shortName: string) => {
    if (!match.score || match.score.length === 0) return '';
    const teamScore = match.score.find(s =>
      s.inning.toLowerCase().includes(teamName.toLowerCase()) ||
      (shortName && s.inning.toLowerCase().includes(shortName.toLowerCase()))
    );
    if (teamScore) return `${teamScore.r}/${teamScore.w} (${teamScore.o})`;
    return '';
  };

  const targetUrl = isLocal ? `/local-match/${matchId}` : `/match/${match.id}`;

  const handleEndMatch = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const score0 = match.score?.[0] || { r: 0, w: 0, o: 0 };
    const score1 = match.score?.[1] || { r: 0, w: 0, o: 0 };
    const team1 = match.teams?.[0] || 'Team 1';
    const team2 = match.teams?.[1] || 'Team 2';
    let summary = score0.r > score1.r
      ? `${team1} won by ${score0.r - score1.r} runs`
      : score1.r > score0.r
        ? `${team2} won by ${score1.r - score0.r} runs`
        : `Match ended in a draw`;
    await updateLocalMatchScore(matchId, { status: 'Completed', result: summary, endedAt: new Date().toISOString() });
    setIsEnded(true); setSummaryText(summary); setShowSummary(true);
  };

  const handleResumeMatch = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    await updateLocalMatchScore(matchId, { status: 'Live', result: '', endedAt: '' });
    setIsEnded(false); setShowSummary(false);
  };

  const handleDeleteMatch = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (window.confirm(`Delete match "${match.name || 'this match'}"?`)) {
      await deleteLocalMatch(matchId);
      window.location.reload();
    }
  };

  const toggleExpand = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setExpanded(v => !v);
  };

  const teams = match.teamInfo || [];

  return (
    <div className={`match-card animate-slide-up${isLive ? ' is-live' : ''}`}>
      <Link to={targetUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
        {/* Header row */}
        <div className="card-header">
          <span className="match-type-badge">{match.matchType || 'Match'}</span>
          {isLive
            ? <span className="live-text">Live</span>
            : isCompleted
              ? <span className="ended-text">Ended</span>
              : <span className="upcoming-text">Scheduled</span>}
        </div>

        {/* Teams + Scores + Win % */}
        {teams.map((team, idx) => {
          const score = renderTeamScore(team.name, team.shortname);
          const winPct = getWinPct(team.name, team.shortname);
          return (
            <div key={idx} className="team-row">
              <div className="team-info">
                {team.img && (
                  <img src={team.img} alt={team.name} className="team-logo"
                    onError={e => e.currentTarget.style.display = 'none'} />
                )}
                <div style={{ minWidth: 0 }}>
                  <div className="team-name">{team.shortname || team.name}</div>
                  {winPct !== null && (
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                      Win {winPct}%
                      <span style={{
                        display: 'inline-block', marginLeft: 6,
                        width: 40, height: 3, borderRadius: 2,
                        background: 'rgba(255,255,255,0.08)',
                        position: 'relative', verticalAlign: 'middle'
                      }}>
                        <span style={{
                          display: 'block', height: '100%',
                          width: `${winPct}%`, borderRadius: 2,
                          background: isLive ? 'var(--color-live)' : 'var(--text-accent)'
                        }} />
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="team-score">{score}</div>
            </div>
          );
        })}

        {/* Status */}
        <div className="card-footer">
          <span className="status-text">{match.status}</span>
        </div>
      </Link>

      {/* Inline Scoreboard Toggle */}
      {match.score && match.score.length > 0 && (
        <>
          <button
            onClick={toggleExpand}
            style={{
              all: 'unset', cursor: 'pointer', display: 'block', width: '100%',
              textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)',
              padding: '6px 0 4px', borderTop: '1px solid rgba(255,255,255,0.05)',
              letterSpacing: '0.06em', textTransform: 'uppercase',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            {expanded ? '▲ Hide Scorecard' : '▼ Show Scorecard'}
          </button>

          {expanded && (
            <div className="inline-scorecard" style={{
              marginTop: 4, borderTop: '1px solid rgba(255,255,255,0.07)',
              animation: 'slideUpFade 0.3s ease both'
            }}>
              {match.score.map((inning, i) => (
                <div key={i} style={{ marginBottom: 12 }}>
                  {/* Inning Header */}
                  <div style={{
                    background: 'rgba(255,255,255,0.04)', padding: '6px 12px',
                    fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-accent)',
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    borderRadius: 6, margin: '8px 0 4px'
                  }}>
                    {inning.inning}
                  </div>
                  {/* Score Row */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '4px 12px 8px', borderBottom: '1px solid rgba(255,255,255,0.05)'
                  }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {inning.r}/{inning.w}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      ({inning.o} ov) &nbsp;
                      <span style={{ color: 'var(--text-muted)' }}>
                        RR: {inning.o > 0 ? (inning.r / inning.o).toFixed(2) : '—'}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Local match action buttons */}
      {isLocal && (
        <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', borderTop: '1px solid var(--border-subtle)' }}>
          <Link to={`/update-match/${matchId}`} onClick={e => e.stopPropagation()} style={{ flex: 1, textAlign: 'center', padding: '0.55rem 0.7rem', background: 'var(--text-accent)', color: 'var(--bg-main)', borderRadius: '6px', textDecoration: 'none', fontWeight: '700', fontSize: '0.8rem' }}>
            {isEnded ? 'Resume' : 'Continue'}
          </Link>
          {isEnded ? (
            <button type="button" onClick={handleResumeMatch} style={{ flex: 1, padding: '0.55rem 0.7rem', background: 'rgba(255,255,255,0.08)', color: 'white', border: '1px solid var(--border-subtle)', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}>
              Restart
            </button>
          ) : (
            <button type="button" onClick={handleEndMatch} style={{ flex: 1, padding: '0.55rem 0.7rem', background: 'rgba(245,158,11,0.15)', color: 'var(--color-upcoming)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}>
              End
            </button>
          )}
          <button type="button" onClick={handleDeleteMatch} style={{ padding: '0.55rem 0.7rem', background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}>
            Delete
          </button>
        </div>
      )}

      {showSummary && (
        <div style={{ padding: '0 1rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          {summaryText}
        </div>
      )}
    </div>
  );
};

export default MatchCard;
