let matches = [];

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(JSON.stringify(payload));
};

export default function handler(req, res) {
  const id = req.query?.id || req.url?.split('/').filter(Boolean).pop();

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.end();
    return;
  }

  if (!id) {
    sendJson(res, 400, { error: 'Missing match id' });
    return;
  }

  if (req.method === 'GET') {
    const match = matches.find((item) => item._id === id || item.id === id);
    if (!match) {
      sendJson(res, 404, { error: 'Match not found' });
      return;
    }
    sendJson(res, 200, { data: match });
    return;
  }

  if (req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        const index = matches.findIndex((item) => item._id === id || item.id === id);
        if (index === -1) {
          sendJson(res, 404, { error: 'Match not found' });
          return;
        }
        matches[index] = { ...matches[index], ...payload, updatedAt: new Date().toISOString() };
        sendJson(res, 200, { data: matches[index] });
      } catch (error) {
        sendJson(res, 400, { error: 'Invalid JSON payload' });
      }
    });
    return;
  }

  if (req.method === 'DELETE') {
    matches = matches.filter((item) => item._id !== id && item.id !== id);
    sendJson(res, 200, { success: true });
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
