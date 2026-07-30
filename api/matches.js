let matches = [];
let nextId = 1;

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(payload));
};

const normalizeMatch = (payload) => {
  const team1 = payload?.teams?.[0] || 'Team 1';
  const team2 = payload?.teams?.[1] || 'Team 2';

  return {
    _id: payload?._id || `local-${nextId++}`,
    id: payload?.id || `local-${nextId}`,
    ...payload,
    isLocal: true,
    overs: payload?.overs || 20,
    players: payload?.players || {},
    liveState: payload?.liveState || {},
    events: payload?.events || [],
    teamInfo: [
      { name: team1, shortname: (team1 || '').substring(0, 3).toUpperCase() },
      { name: team2, shortname: (team2 || '').substring(0, 3).toUpperCase() }
    ],
    score: [
      { r: 0, w: 0, o: 0, inning: `${team1} Inning 1` },
      { r: 0, w: 0, o: 0, inning: `${team2} Inning 1` }
    ],
    createdAt: payload?.createdAt || new Date().toISOString(),
    updatedAt: payload?.updatedAt || new Date().toISOString()
  };
};

export default function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.end();
    return;
  }

  if (req.method === 'GET') {
    sendJson(res, 200, { data: matches });
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const created = normalizeMatch(payload);
        matches = [created, ...matches];
        sendJson(res, 201, { data: created });
      } catch (error) {
        sendJson(res, 400, { error: 'Invalid JSON payload' });
      }
    });
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
