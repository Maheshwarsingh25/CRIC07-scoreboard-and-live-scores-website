import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchMatchDetails, fetchMatchScorecard } from '../services/api';
import { fetchLocalMatchDetails } from '../services/localApi';
import { ArrowLeft } from 'lucide-react';

/* ──────────────── Helpers ──────────────── */
const cell: React.CSSProperties = { padding: '10px 12px', textAlign: 'right', fontSize: '0.85rem' };
const headerCell: React.CSSProperties = { ...cell, color: '#888', fontWeight: 500, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', padding: '8px 12px' };

const tabBtn = (active: boolean): React.CSSProperties => ({
  flex: 1, padding: '14px 0', background: 'none', border: 'none',
  borderBottom: active ? '2px solid var(--text-accent)' : '2px solid transparent',
  color: active ? 'var(--text-primary)' : '#666',
  fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem',
  letterSpacing: '0.08em', textTransform: 'uppercase', transition: 'all 0.2s'
});

const teamTabBtn = (active: boolean): React.CSSProperties => ({
  flex: 1, padding: '10px 0', background: active ? 'rgba(200,180,140,0.08)' : 'none',
  border: 'none', borderBottom: active ? '2px solid var(--color-live)' : '2px solid transparent',
  color: active ? 'var(--text-primary)' : '#666',
  fontWeight: 600, cursor: 'pointer', fontSize: '0.8rem', transition: 'all 0.2s'
});

/* Full Batting Scorecard Table */
const BattingTable: React.FC<{ innings: any }> = ({ innings }) => {
  const batters = innings?.batting || [];
  const extras = innings?.extras;
  const total = innings?.score;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <th style={{ ...headerCell, textAlign: 'left', minWidth: 160 }}>Batting</th>
            <th style={headerCell}>R</th>
            <th style={headerCell}>B</th>
            <th style={headerCell}>4s</th>
            <th style={headerCell}>6s</th>
            <th style={headerCell}>S/R</th>
          </tr>
        </thead>
        <tbody>
          {batters.map((b: any, i: number) => (
            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <td style={{ padding: '10px 12px' }}>
                <div style={{ fontWeight: 500, fontSize: '0.88rem', color: b.dismissal === 'not out' ? 'var(--color-live)' : 'var(--text-primary)' }}>
                  {b.name}{b.role && <span style={{ color: '#555', fontWeight: 400, fontSize: '0.75rem' }}> ({b.role})</span>}
                </div>
                <div style={{ fontSize: '0.73rem', color: '#555', marginTop: 2 }}>
                  {b.dismissal ? (
                    b.dismissal === 'not out' ? 'not out' : <>▾ {b.dismissal}</>
                  ) : '—'}
                </div>
              </td>
              <td style={{ ...cell, fontWeight: 700, color: Number(b.r) >= 50 ? 'var(--text-accent)' : 'var(--text-primary)' }}>{b.r ?? '—'}</td>
              <td style={{ ...cell, color: '#888' }}>{b.b ?? '—'}</td>
              <td style={{ ...cell, color: '#888' }}>{b['4s'] ?? '—'}</td>
              <td style={{ ...cell, color: '#888' }}>{b['6s'] ?? '—'}</td>
              <td style={{ ...cell, color: '#888' }}>{b.sr ?? '—'}</td>
            </tr>
          ))}

          {/* Extras row */}
          {extras !== undefined && (
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <td style={{ padding: '10px 12px', color: '#888', fontSize: '0.85rem' }}>
                Extras
                {extras?.detail && <span style={{ color: '#555', marginLeft: 8, fontSize: '0.73rem' }}>({extras.detail})</span>}
              </td>
              <td style={{ ...cell, color: '#888' }}>{typeof extras === 'object' ? extras.total ?? extras : extras}</td>
              <td colSpan={4} />
            </tr>
          )}

          {/* Total row */}
          {total && (
            <tr style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
              <td style={{ padding: '10px 12px', fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                Total runs
                {innings.wickets !== undefined && innings.overs !== undefined && (
                  <span style={{ fontWeight: 400, color: '#888', fontSize: '0.78rem', marginLeft: 6 }}>
                    ({innings.wickets} wkts, {innings.overs} ov)
                  </span>
                )}
              </td>
              <td style={{ ...cell, fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }} colSpan={5}>
                {innings.score}{innings.wickets !== undefined ? `/${innings.wickets}` : ''}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Yet to bat */}
      {innings?.yetToBat && innings.yetToBat.length > 0 && (
        <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ color: '#888', fontSize: '0.78rem', marginBottom: 4 }}>Yet to bat</div>
          <div style={{ color: '#666', fontSize: '0.82rem' }}>{innings.yetToBat.join(' · ')}</div>
        </div>
      )}

      {/* Fall of wickets */}
      {innings?.fow && innings.fow.length > 0 && (
        <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ color: '#888', fontSize: '0.78rem', marginBottom: 6 }}>Fall of wickets</div>
          <div style={{ color: '#666', fontSize: '0.78rem', lineHeight: 1.8 }}>
            {innings.fow.map((f: any, i: number) => (
              <span key={i}>
                <strong style={{ color: 'var(--text-secondary)' }}>{f.score}</strong>
                {f.detail && <span> ({f.detail})</span>}
                {i < innings.fow.length - 1 && ' · '}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* Full Bowling Scorecard Table */
const BowlingTable: React.FC<{ innings: any }> = ({ innings }) => {
  const bowlers = innings?.bowling || [];
  if (!bowlers.length) return null;

  return (
    <div style={{ overflowX: 'auto', borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: 8 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <th style={{ ...headerCell, textAlign: 'left', minWidth: 140 }}>Bowling</th>
            <th style={headerCell}>O</th>
            <th style={headerCell}>M</th>
            <th style={headerCell}>R</th>
            <th style={headerCell}>W</th>
            <th style={headerCell}>Econ</th>
          </tr>
        </thead>
        <tbody>
          {bowlers.map((b: any, i: number) => (
            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <td style={{ padding: '10px 12px' }}>
                <div style={{ fontWeight: 500, fontSize: '0.88rem' }}>
                  {b.name}{b.isCaptain && <span style={{ color: '#555', fontSize: '0.72rem' }}> (C)</span>}
                </div>
              </td>
              <td style={{ ...cell, color: '#888' }}>{b.o ?? b.overs ?? '—'}</td>
              <td style={{ ...cell, color: '#888' }}>{b.m ?? b.maidens ?? '—'}</td>
              <td style={{ ...cell, color: '#888' }}>{b.r ?? b.runs ?? '—'}</td>
              <td style={{ ...cell, fontWeight: 700, color: Number(b.w ?? b.wickets) >= 3 ? 'var(--color-live)' : 'var(--text-primary)' }}>
                {b.w ?? b.wickets ?? '—'}
              </td>
              <td style={{ ...cell, color: '#888' }}>{b.eco ?? b.economy ?? b.econ ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ──────────────── Simple scoreboard from match.score[] ──────────────── */
const SimpleScoreboard: React.FC<{ match: any }> = ({ match }) => {
  const scores = match.score || [];
  if (!scores.length) return <div style={{ padding: '2rem', textAlign: 'center', color: '#555' }}>No score data available yet.</div>;

  return (
    <div>
      {scores.map((inning: any, i: number) => {
        const rr = inning.o > 0 ? (inning.r / inning.o).toFixed(2) : '—';
        return (
          <div key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '16px 20px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-accent)', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8 }}>
              {inning.inning}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {inning.r}/{inning.w}
              </span>
              <span style={{ color: '#888', fontSize: '0.88rem' }}>({inning.o} ov)</span>
              <span style={{ color: '#555', fontSize: '0.82rem', marginLeft: 'auto' }}>RR: {rr}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ──────────────── Main Page ──────────────── */
const MatchCenter: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isLocal = searchParams.get('local') === 'true';
  const navigate = useNavigate();

  const [match, setMatch] = useState<any>(null);
  const [scorecard, setScorecard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'SUMMARY' | 'SCORECARD' | 'COMMENTARY'>('SCORECARD');
  const [activeInningIdx, setActiveInningIdx] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      if (id) {
        if (isLocal) {
          const localData = await fetchLocalMatchDetails(id);
          setMatch(localData);
        } else {
          const [matchData, scorecardData] = await Promise.all([
            fetchMatchDetails(id),
            fetchMatchScorecard(id)
          ]);
          setMatch(matchData);
          setScorecard(scorecardData);
        }
      }
      setLoading(false);
    };
    loadData();
  }, [id, isLocal]);

  if (loading) return <div className="spinner" style={{ marginTop: '4rem' }} />;
  if (!match) return <div className="container" style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Match not found.</div>;

  /* Determine innings tabs */
  const innings: string[] = scorecard
    ? (Array.isArray(scorecard) ? scorecard.map((s: any) => s.inning || `Innings ${s + 1}`) : [])
    : (match.score || []).map((s: any) => s.inning || 'Innings');

  /* Top performers */
  let topBatter = { name: '—', score: 0 };
  let topBowler = { name: '—', wickets: 0, runs: 999 };
  if (scorecard && Array.isArray(scorecard)) {
    scorecard.forEach((inn: any) => {
      (inn.batting || []).forEach((b: any) => {
        if (Number(b.r) > topBatter.score) topBatter = { name: b.name, score: Number(b.r) };
      });
      (inn.bowling || []).forEach((b: any) => {
        const w = Number(b.w); const r = Number(b.r);
        if (w > topBowler.wickets || (w === topBowler.wickets && r < topBowler.runs))
          topBowler = { name: b.name, wickets: w, runs: r };
      });
    });
  }

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '1rem' }}>
      {/* Back */}
      <button onClick={() => navigate(-1)} style={{
        background: 'none', border: 'none', color: '#666', cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 8, margin: '1rem 0',
        fontSize: '0.88rem'
      }}>
        <ArrowLeft size={15} /> Back
      </button>

      {/* Match header */}
      <div style={{
        background: 'rgba(18,18,18,0.8)', borderRadius: 14,
        border: '1px solid rgba(255,255,255,0.07)',
        padding: '1.5rem', marginBottom: 12, textAlign: 'center'
      }}>
        <div style={{ color: '#555', fontSize: '0.78rem', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>
          {match.matchType}  {match.venue ? `· ${match.venue}` : ''}
        </div>
        <div style={{ fontSize: '0.95rem', color: '#888', marginBottom: 12 }}>{match.name}</div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{match.status}</div>
      </div>

      {/* Live score bar (if scores exist) */}
      {match.score && match.score.length > 0 && <SimpleScoreboard match={match} />}

      {/* Tabs */}
      <div style={{
        display: 'flex', background: 'rgba(12,12,12,0.9)',
        borderBottom: '1px solid rgba(255,255,255,0.06)', marginTop: 12, borderRadius: '12px 12px 0 0'
      }}>
        {(['SUMMARY', 'SCORECARD', 'COMMENTARY'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={tabBtn(activeTab === tab)}>{tab}</button>
        ))}
      </div>

      {/* Content */}
      <div style={{ background: 'rgba(14,14,14,0.85)', borderRadius: '0 0 14px 14px', border: '1px solid rgba(255,255,255,0.06)', minHeight: 400 }}>

        {/* ── SUMMARY ── */}
        {activeTab === 'SUMMARY' && (
          <div style={{ padding: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'Best Batter', name: topBatter.name, sub: `${topBatter.score} runs` },
                { label: 'Best Bowler', name: topBowler.name, sub: `${topBowler.wickets}/${topBowler.runs}` }
              ].map(({ label, name, sub }) => (
                <div key={label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '1rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ color: '#555', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>{name}</div>
                  <div style={{ color: 'var(--text-accent)', fontSize: '0.85rem', marginTop: 2 }}>{sub}</div>
                </div>
              ))}
            </div>
            {match.tossWinner && (
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '1rem', border: '1px solid rgba(255,255,255,0.06)', fontSize: '0.88rem' }}>
                <div style={{ color: '#555', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.06em' }}>Match Info</div>
                <div style={{ color: '#888', lineHeight: 2 }}>
                  <div><strong style={{ color: '#bbb' }}>Toss:</strong> {match.tossWinner} chose to {match.tossChoice}</div>
                  <div><strong style={{ color: '#bbb' }}>Date:</strong> {match.date}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── SCORECARD ── */}
        {activeTab === 'SCORECARD' && (
          <div>
            {/* Innings sub-tabs */}
            {innings.length > 0 && (
              <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {innings.map((label: string, idx: number) => (
                  <button key={idx} onClick={() => setActiveInningIdx(idx)} style={teamTabBtn(activeInningIdx === idx)}>
                    {label.length > 25 ? label.substring(0, 22) + '…' : label}
                  </button>
                ))}
              </div>
            )}

            {/* Render API scorecard */}
            {!isLocal && scorecard && Array.isArray(scorecard) && scorecard[activeInningIdx] ? (
              <div>
                <BattingTable innings={scorecard[activeInningIdx]} />
                <BowlingTable innings={scorecard[activeInningIdx]} />
              </div>
            ) : isLocal ? (
              /* Local match scoreboard from liveState */
              <LocalScoreboard match={match} inningIdx={activeInningIdx} />
            ) : (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#444' }}>
                Detailed scorecard not available for this match.
              </div>
            )}
          </div>
        )}

        {/* ── COMMENTARY ── */}
        {activeTab === 'COMMENTARY' && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#444', fontSize: '0.9rem' }}>
            Live ball-by-ball commentary is not available in the current API tier.
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Local match detailed scoreboard ── */
const LocalScoreboard: React.FC<{ match: any; inningIdx: number }> = ({ match, inningIdx }) => {
  const score = match.score?.[inningIdx] || { r: 0, w: 0, o: 0 };
  const liveState = match.liveState || {};
  const playerScores: Record<string, any> = liveState.playerScores || {};
  const events: string[] = match.events || [];
  const players = match.players || {};
  const teamPlayers: string[] = inningIdx === 0
    ? (players.team1 || [])
    : (players.team2 || []);

  // Build batting rows from playerScores for players in this inning's team
  const batters = teamPlayers
    .filter(p => playerScores[p])
    .map(p => ({ name: p, ...playerScores[p] }));

  return (
    <div>
      {/* Score banner */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {score.r}/{score.w}
        </div>
        <div style={{ color: '#888', fontSize: '0.85rem', marginTop: 2 }}>
          ({score.o} overs) &nbsp; RR: {score.o > 0 ? (score.r / score.o).toFixed(2) : '—'}
        </div>
      </div>

      {/* Batting table */}
      {batters.length > 0 ? (
        <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <th style={{ ...headerCell, textAlign: 'left' }}>Batsman</th>
              <th style={headerCell}>R</th>
              <th style={headerCell}>B</th>
              <th style={headerCell}>4s</th>
              <th style={headerCell}>6s</th>
              <th style={headerCell}>S/R</th>
            </tr>
          </thead>
          <tbody>
            {batters.map((b: any, i: number) => {
              const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.00';
              const isStriker = b.name === liveState.striker;
              const isNonStriker = b.name === liveState.nonStriker;
              return (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: isStriker ? 'rgba(74,222,128,0.05)' : 'none' }}>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ fontWeight: 500, fontSize: '0.88rem' }}>
                      {b.name}
                      {isStriker && <span style={{ color: 'var(--color-live)', fontSize: '0.65rem', marginLeft: 5 }}>★</span>}
                      {isNonStriker && <span style={{ color: '#888', fontSize: '0.65rem', marginLeft: 5 }}>◆</span>}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#555' }}>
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
            })}
          </tbody>
        </table>
      ) : (
        <div style={{ padding: '1.5rem 20px', color: '#443' }}>
          {/* Fallback: show current live players */}
          {liveState.striker && (
            <div style={{ color: '#888', fontSize: '0.88rem', marginBottom: 6 }}>
              <strong style={{ color: '#bbb' }}>Striker:</strong> {liveState.striker}
              {playerScores[liveState.striker] && ` — ${playerScores[liveState.striker].runs} runs off ${playerScores[liveState.striker].balls} balls`}
            </div>
          )}
          {liveState.nonStriker && (
            <div style={{ color: '#888', fontSize: '0.88rem', marginBottom: 6 }}>
              <strong style={{ color: '#bbb' }}>Non-Striker:</strong> {liveState.nonStriker}
            </div>
          )}
          {!liveState.striker && <div style={{ color: '#444' }}>Batting data will appear once the match begins.</div>}
        </div>
      )}

      {/* Bowling section */}
      {liveState.bowler && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '12px 20px' }}>
          <div style={{ color: '#555', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Bowling</div>
          <div style={{ color: '#888', fontSize: '0.88rem' }}>
            <strong style={{ color: '#bbb' }}>{liveState.bowler}</strong>
            {liveState.bowlerStats && ` — ${liveState.bowlerStats.overs || 0} ov, ${liveState.bowlerStats.runs || 0} runs, ${liveState.bowlerStats.wickets || 0} wkts`}
          </div>
        </div>
      )}

      {/* Recent events */}
      {events.length > 0 && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '12px 20px' }}>
          <div style={{ color: '#555', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Recent Ball-by-Ball</div>
          {events.slice(-8).reverse().map((ev: string, i: number) => (
            <div key={i} style={{ color: '#666', fontSize: '0.82rem', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
              {ev}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MatchCenter;
