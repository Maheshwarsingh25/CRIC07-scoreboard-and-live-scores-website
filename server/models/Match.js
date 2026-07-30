const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  name: { type: String, required: true },
  matchType: { type: String, default: 'Local Tournament' },
  status: { type: String, default: 'Live' },
  venue: { type: String, required: true },
  date: { type: String, default: () => new Date().toISOString().split('T')[0] },
  teams: [{ type: String }],
  teamInfo: [{
    name: String,
    shortname: String,
    img: { type: String, default: 'https://via.placeholder.com/150/8ab4f8/FFFFFF?text=L' }
  }],
  score: [{
    r: { type: Number, default: 0 },
    w: { type: Number, default: 0 },
    o: { type: Number, default: 0 },
    inning: String
  }],
  players: { type: Object, default: {} },
  liveState: { type: Object, default: {} },
  events: [{ type: String }],
  overs: { type: Number, default: 20 },
  tossWinner: String,
  tossChoice: String,
  matchWinner: String,
  result: String,
  endedAt: String,
  isLocal: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
