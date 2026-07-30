const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const Match = require('./models/Match');

// MongoDB Connection with fallback to in-memory store for local development
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://singhmaheshwar2005_db_user:ZmtvjCOwPiVCmlAY@cric07.cma52ut.mongodb.net/?appName=Cric07";

let dbConnected = false;
mongoose.connect(MONGO_URI)
  .then(() => {
    dbConnected = true;
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    dbConnected = false;
    console.error('Failed to connect to MongoDB, using in-memory fallback. Error:', err.message || err);
  });

// In-memory fallback store when MongoDB isn't reachable
const inMemoryMatches = [];
const generateId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;

// Helper functions to abstract DB vs memory
const dbFindAll = async () => {
  if (dbConnected) return await Match.find().sort({ createdAt: -1 });
  return [...inMemoryMatches].sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0));
};

const dbFindById = async (id) => {
  if (dbConnected) return await Match.findById(id);
  return inMemoryMatches.find(m => m._id === id || m.id === id) || null;
};

const dbCreate = async (data) => {
  if (dbConnected) {
    const doc = new Match(data);
    return await doc.save();
  }
  const newDoc = { ...data, _id: generateId(), createdAt: Date.now(), updatedAt: Date.now() };
  inMemoryMatches.push(newDoc);
  return newDoc;
};

const dbUpdate = async (id, updateData) => {
  if (dbConnected) return await Match.findByIdAndUpdate(id, updateData, { new: true });
  const idx = inMemoryMatches.findIndex(m => m._id === id || m.id === id);
  if (idx === -1) return null;
  inMemoryMatches[idx] = { ...inMemoryMatches[idx], ...updateData, updatedAt: Date.now() };
  return inMemoryMatches[idx];
};

const dbDelete = async (id) => {
  if (dbConnected) {
    await Match.findByIdAndDelete(id);
    return true;
  }
  const idx = inMemoryMatches.findIndex(m => m._id === id || m.id === id);
  if (idx === -1) return false;
  inMemoryMatches.splice(idx, 1);
  return true;
};

// Routes
// 1. Get all local matches
app.get('/api/matches', async (req, res) => {
  try {
    const matches = await dbFindAll();
    res.json({ data: matches });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// 2. Get a single local match
app.get('/api/matches/:id', async (req, res) => {
  try {
    const match = await dbFindById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json({ data: match });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch match' });
  }
});

// 3. Create a new local match
app.post('/api/matches', async (req, res) => {
  try {
    const payload = {
      ...req.body,
      isLocal: true,
      overs: req.body.overs || 20,
      players: req.body.players || {},
      liveState: req.body.liveState || {},
      events: req.body.events || [],
      teamInfo: [
        { name: req.body.teams[0], shortname: (req.body.teams[0] || '').substring(0, 3).toUpperCase() },
        { name: req.body.teams[1], shortname: (req.body.teams[1] || '').substring(0, 3).toUpperCase() }
      ],
      score: [
        { r: 0, w: 0, o: 0, inning: `${req.body.teams?.[0] || 'Team 1'} Inning 1` },
        { r: 0, w: 0, o: 0, inning: `${req.body.teams?.[1] || 'Team 2'} Inning 1` }
      ]
    };
    const savedMatch = await dbCreate(payload);
    res.status(201).json({ data: savedMatch });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create match' });
  }
});

// 4. Update a local match (Update Score)
app.put('/api/matches/:id', async (req, res) => {
  try {
    const updatedMatch = await dbUpdate(req.params.id, req.body);
    if (!updatedMatch) return res.status(404).json({ error: 'Match not found' });
    res.json({ data: updatedMatch });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update match' });
  }
});

// 5. Delete a local match
app.delete('/api/matches/:id', async (req, res) => {
  try {
    const ok = await dbDelete(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Match not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete match' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
