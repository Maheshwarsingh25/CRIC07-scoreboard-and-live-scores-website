import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isToday, isTomorrow, isYesterday, isAfter, endOfToday, endOfDay, addDays } from 'date-fns';
import { fetchLiveMatches, fetchAllMatches } from '../services/api';
import { fetchLocalMatches } from '../services/localApi';
import MatchCard from '../components/MatchCard';

const Home: React.FC = () => {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  
  const currentTab = searchParams.get('tab') || 'live';

  useEffect(() => {
    const loadMatches = async () => {
      setLoading(true);
      const [liveApiData, allApiData, localData] = await Promise.all([
        fetchLiveMatches(),
        fetchAllMatches(),
        fetchLocalMatches()
      ]);
      const combined = [...localData, ...liveApiData, ...allApiData];
      const uniqueMatches = Array.from(new Map(combined.map(m => [(m as any)._id || m.id, m])).values());
      setMatches(uniqueMatches);
      setLoading(false);
    };
    loadMatches();
  }, []);

  const parseMatchDate = (match: any) => {
    if (!match) return null;
    if (match.date) return new Date(match.date);
    if (match.dateTimeGMT) return new Date(match.dateTimeGMT);
    return null;
  };

  // Filter out women's matches
  const isMensMatch = (match: any): boolean => {
    const text = (
      String(match.name || '') + ' ' +
      (match.teams || []).join(' ') +
      (match.teamInfo || []).map((t: any) => t.name).join(' ')
    ).toLowerCase();
    const womensKeywords = ['women', ' w vs', 'vs w ', ' w,', ',w ', 'female', 'girls', '-w ', ' w-', 'woman'];
    return !womensKeywords.some(kw => text.includes(kw));
  };

  const isCompletedMatch = (match: any) => {
    const status = String(match.status || '').toLowerCase();
    if (match.matchWinner) return true;
    if (status.includes('won') || status.includes('completed') || status.includes('draw') || status.includes('tie')) return true;
    if (match.result) return true;
    return false;
  };

  const isLiveMatch = (match: any) => {
    const status = String(match.status || '').toLowerCase();
    if (status.includes('live') || status.includes('need') || status.includes('in') || status.includes('overs')) return true;
    if (match.score && match.score.length > 0 && !isCompletedMatch(match)) return true;
    return false;
  };

  const isTodayMatch = (match: any) => {
    const d = parseMatchDate(match);
    return d ? isToday(d) : false;
  };

  const isYesterdayMatch = (match: any) => {
    const d = parseMatchDate(match);
    return d ? isYesterday(d) : false;
  };

  const isUpcomingMatch = (match: any) => {
    const d = parseMatchDate(match);
    if (!d) return false;
    // upcoming means tomorrow or later (exclude any match happening today)
    return isTomorrow(d) || isAfter(d, endOfToday());
  };

  // Top-10 ICC ranked cricket nations (used for upcoming filter)
  const TOP_10_TEAMS = [
    'india', 'australia', 'england', 'pakistan', 'south africa',
    'new zealand', 'west indies', 'sri lanka', 'bangladesh', 'afghanistan',
  ];

  // Domestic league keywords – matches containing these are club/franchise, not international
  const DOMESTIC_KEYWORDS = [
    'premier league', 'super league', 'blast', ' league', 'vijay hazare',
    'ranji', 'ipl', 'bbl', 'cpl', 'sa20', 'psl ', 'lpl', 'bpl',
    'hundred', 'super smash', 'big bash', 'dpl', 'dcc', 'sma20',
    'championship', 'trophy', 'tournament', ' cup',
  ];

  const isDomesticLeague = (match: any): boolean => {
    const name = String(match.name || '').toLowerCase();
    return DOMESTIC_KEYWORDS.some(kw => name.includes(kw));
  };

  // Returns true if match involves at least one top-10 ICC ranked team (not domestic)
  const isTop10Match = (match: any): boolean => {
    if (isDomesticLeague(match)) return false;
    const allTeamText = (match.teams || []).map((t: string) => t.toLowerCase()).join(' ');
    return TOP_10_TEAMS.some(team => allTeamText.includes(team));
  };

  // Live: Top-10 nations + ICC registered + Men's only
  const todayLive = matches.filter(m => isTodayMatch(m) && isLiveMatch(m) && isTop10Match(m) && isMensMatch(m));
  const todayEnded = matches.filter(m => isTodayMatch(m) && isCompletedMatch(m) && isMensMatch(m));
  const todayScheduled = matches.filter(m => isTodayMatch(m) && !isLiveMatch(m) && !isCompletedMatch(m) && isMensMatch(m));
  const yesterdayMatches = matches.filter(m => isYesterdayMatch(m) && isMensMatch(m));
  const pastMatches = matches.filter(m => isCompletedMatch(m) && !isTodayMatch(m) && isMensMatch(m));
  const upcomingMatches = matches.filter(m => isUpcomingMatch(m) && isTop10Match(m) && isMensMatch(m));

  // Upcoming tab: top-10 teams + men's only
  const tomorrowMatches = matches.filter(m => {
    const d = parseMatchDate(m);
    return d ? isTomorrow(d) && isTop10Match(m) && isMensMatch(m) : false;
  });

  const futureMatches = matches.filter(m => {
    const d = parseMatchDate(m);
    if (!d) return false;
    const endOfTomorrow = endOfDay(addDays(new Date(), 1));
    return isAfter(d, endOfTomorrow) && isTop10Match(m) && isMensMatch(m);
  });

  const indiaUpcoming = matches.filter(m => {
    if (!isUpcomingMatch(m) || !isMensMatch(m)) return false;
    const searchString = (m.teams?.join(' ') + ' ' + m.name).toLowerCase();
    return searchString.includes('india') && !searchString.includes('indiana');
  });

  const renderMatchSection = (
    title: string,
    items: any[],
    badge?: { label: string; type: 'live' | 'upcoming' | 'ended' }
  ) => {
    if (!items.length) return null;
    return (
      <div style={{ marginBottom: '2.5rem', animation: 'slideUpFade 0.5s ease both' }}>
        <div className="section-heading">
          <h2>{title}</h2>
          {badge && (
            <span className={`heading-badge ${badge.type}`}>{badge.label}</span>
          )}
          <span className="heading-line" />
        </div>
        <div className="match-grid">
          {items.map((match) => (
            <MatchCard key={(match as any)._id || match.id} match={match} />
          ))}
        </div>
      </div>
    );
  };

  const EmptyState = ({ icon, message }: { icon: string; message: string }) => (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      {message}
    </div>
  );

  return (
    <div className="container">
      {loading ? (
        <div className="spinner"></div>
      ) : (
        <>
          {renderMatchSection('India Upcoming Matches', indiaUpcoming, { label: 'IND', type: 'upcoming' })}

          {currentTab === 'live' && (
            <>
              {renderMatchSection('Today — Live', todayLive, { label: '● Live', type: 'live' })}
              {renderMatchSection('Today — Scheduled', todayScheduled)}
              {renderMatchSection('Today — Ended', todayEnded, { label: 'Ended', type: 'ended' })}
              {!todayLive.length && !todayScheduled.length && !todayEnded.length && (
                <EmptyState icon="🏟️" message="No international matches today. Check back later." />
              )}
            </>
          )}

          {currentTab === 'upcoming' && (
            <>
              {renderMatchSection('Tomorrow', tomorrowMatches, { label: 'Top 10 Teams', type: 'upcoming' })}
              {renderMatchSection('Future Matches', futureMatches, { label: 'Top 10 Teams', type: 'upcoming' })}
              {!tomorrowMatches.length && !futureMatches.length && (
                <EmptyState icon="📅" message="No upcoming matches from top-10 nations found." />
              )}
            </>
          )}

          {currentTab === 'results' && (
            <>
              {renderMatchSection('Yesterday', yesterdayMatches, { label: 'Ended', type: 'ended' })}
              {renderMatchSection('Past Matches', pastMatches)}
              {!yesterdayMatches.length && !pastMatches.length && (
                <EmptyState icon="📋" message="No recent results found." />
              )}
            </>
          )}

          {currentTab !== 'live' && currentTab !== 'upcoming' && currentTab !== 'results' && (
            <>
              {renderMatchSection('Today — Live', todayLive)}
              {renderMatchSection('Today — Scheduled', todayScheduled)}
              {renderMatchSection('Today — Ended', todayEnded)}
              {renderMatchSection('Yesterday', yesterdayMatches)}
              {renderMatchSection('Upcoming Matches', upcomingMatches)}
              {renderMatchSection('Past Matches', pastMatches)}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
