
const express = require('express');
const L19 = require('../data/level14Db');

const r = express.Router();

const LEVEL = L19.LEVEL;
const NEXT_LEVEL = LEVEL + 1;
const COST_SKIP = 50;
const REWARD_VIDEO = 75;

const TITLE = 'Stop the fire before it burns down everything!';
const ACTIONS = ['water', 'valve_off'];

// the hints shown in the HINTS popup (change them here only)
const HINTS = [
  'The water has no use.',
  'Drag the screen to the right and find the valve.',
];

// score from the number of wrong taps (water) + the final one
const grade = (attempts) => {
  if (attempts <= 1) return { score: 300, stars: 3 };
  if (attempts <= 3) return { score: 200, stars: 2 };
  return { score: 100, stars: 1 };
};

/* ---------- HELPERS ---------- */

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error('[BrainTwist L19 Error]', req.method, req.originalUrl, err);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'server_error', message: err.message });
    }
  }
};

const toId = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const bad = (res, status, error, message) =>
  res.status(status).json({ success: false, error, message });

r.use(async (req, res, next) => {
  await L19.ready;
  next();
});

const openSession = async (req, res) => {
  const sessionId = toId(req.body && req.body.sessionId);
  const playerId = toId(req.body && req.body.playerId);

  if (!sessionId || !playerId) {
    bad(res, 400, 'ids_required', 'sessionId and playerId are required');
    return null;
  }

  const session = await L19.getSession(sessionId, playerId);
  if (!session) {
    bad(res, 404, 'no_session', 'Session not found');
    return null;
  }
  if (session.status !== 'in_progress') {
    bad(res, 409, 'already_completed', 'This level is already completed');
    return null;
  }

  return { session, sessionId, playerId };
};

const tryUnlock = async (playerId, attempts) => {
  try {
    await L19.unlockNext(playerId, attempts);
  } catch (err) {
    console.error('[BrainTwist L19] could not unlock next level:', err.message);
  }
};

/* ---------- POST /start   body: { playerId } ---------- */

r.post('/start', handle(async (req, res) => {
  const playerId = toId(req.body && req.body.playerId);
  if (!playerId) return bad(res, 400, 'playerId_required', 'playerId is required');

  const player = await L19.getPlayer(playerId);
  if (!player) return bad(res, 404, 'no_player', 'Player not found');

  await L19.abandonActive(playerId);
  const session = await L19.createSession(playerId);

  res.json({
    success: true,
    sessionId: session.id,
    level: LEVEL,
    status: session.status,
    title: TITLE,
    hints: Number(player.hints) || 0,
  });
}));

/* ---------- POST /action   body: { sessionId, playerId, action } ----------
   action = water     -> useless, counts as a wrong try
   action = valve_off -> closes the gas valve = level solved
------------------------------------------------------------------------- */

r.post('/action', handle(async (req, res) => {
  const action = String((req.body && req.body.action) || '');
  if (!ACTIONS.includes(action)) return bad(res, 400, 'bad_action', 'Unknown action');

  const ctx = await openSession(req, res);
  if (!ctx) return;
  const { session, sessionId, playerId } = ctx;

  if (action === 'water') {
    await L19.recordAction(sessionId, action, false);
    return res.json({
      success: true,
      correct: false,
      completed: false,
      message: 'The water has no use.',
    });
  }

  // valve_off -> solved
  await L19.recordAction(sessionId, action, true);

  const attempts = (await L19.countWrong(sessionId)) + 1;
  const seconds = Number(session.elapsed) || 0;
  const { score, stars } = grade(attempts);

  await L19.completeSession(sessionId, attempts, seconds);

  let progressSaved = false;
  try {
    await L19.saveProgress(playerId, score, stars, attempts);
    progressSaved = true;
  } catch (err) {
    console.error('[BrainTwist L19] could not save progress:', err.message);
  }
  await tryUnlock(playerId, attempts);

  res.json({
    success: true,
    correct: true,
    completed: true,
    message: 'The valve is closed. Fire is out!',
    score,
    stars,
    attempts,
    seconds,
    progressSaved,
    next: NEXT_LEVEL,
    hints: await L19.getHints(playerId),
  });
}));

/* ---------- POST /hint   body: { sessionId, playerId }   (free) ---------- */

r.post('/hint', handle(async (req, res) => {
  const ctx = await openSession(req, res);
  if (!ctx) return;
  const { sessionId, playerId } = ctx;

  await L19.markHintUsed(sessionId);

  res.json({
    success: true,
    texts: HINTS,
    text: HINTS.join(' '),
    hints: await L19.getHints(playerId),
    cost: 0,
  });
}));

/* ---------- POST /skip   body: { sessionId, playerId }   (costs 50 hints) ---------- */

r.post('/skip', handle(async (req, res) => {
  const ctx = await openSession(req, res);
  if (!ctx) return;
  const { sessionId, playerId } = ctx;

  const hints = await L19.spendHints(playerId, COST_SKIP);
  if (hints === null) return bad(res, 402, 'not_enough_hints', 'Not enough hints');

  await L19.skipSession(sessionId);
  await tryUnlock(playerId, 0);

  res.json({
    success: true,
    correct: true,
    completed: true,
    skipped: true,
    message: 'Level skipped!',
    score: 0,
    stars: 0,
    attempts: 1,
    next: NEXT_LEVEL,
    hints,
  });
}));

/* ---------- POST /reward   body: { playerId, kind: 'video' }   (+75 hints) ---------- */

r.post('/reward', handle(async (req, res) => {
  const playerId = toId(req.body && req.body.playerId);
  if (!playerId) return bad(res, 400, 'playerId_required', 'playerId is required');
  if (!req.body || req.body.kind !== 'video') return bad(res, 400, 'bad_kind', 'Unknown reward');

  const player = await L19.getPlayer(playerId);
  if (!player) return bad(res, 404, 'no_player', 'Player not found');

  const hints = await L19.addHints(playerId, REWARD_VIDEO);
  res.json({ success: true, added: REWARD_VIDEO, hints });
}));

/* ---------- GET /status/:playerId ---------- */

r.get('/status/:playerId', handle(async (req, res) => {
  const playerId = toId(req.params.playerId);
  if (!playerId) return bad(res, 400, 'playerId_required', 'playerId is required');

  const row = await L19.getProgress(playerId);

  res.json({
    success: true,
    level: LEVEL,
    completed: Boolean(row && row.is_completed),
    score: row ? Number(row.score) || 0 : 0,
    stars: row ? Number(row.stars) || 0 : 0,
    attempts: row ? Number(row.attempts) || 0 : 0,
    completedAt: row ? row.completed_at : null,
  });
}));

module.exports = r;