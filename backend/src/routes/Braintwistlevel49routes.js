
const express = require('express');
const db = require('../data/level49Db');

const router = express.Router();

db.initLevel49Db().catch((e) => console.error('[Level49] DB init failed:', e));

const clean = (s) => String(s || '').toUpperCase().replace(/[^A-Z]/g, '');

// GET /api/braintwist/level49/info?playerId=xxx
router.get('/info', async (req, res) => {
  try {
    const playerId = String(req.query.playerId || '');
    if (!playerId) return res.status(400).json({ ok: false, error: 'playerId required' });

    const cfg = await db.getConfig();
    if (!cfg) return res.status(500).json({ ok: false, error: 'level49 config missing' });

    const progress = await db.ensureProgress(playerId);
    res.json({
      ok: true,
      level: 49,
      question: 'Find the word in this picture!',
      length: clean(String(cfg.answer).split(',')[0]).length,
      rows: [1, 3, 5], // pyramid of T's shown in the picture
      skipCost: cfg.skip_cost,
      solved: !!progress.solved,
    });
  } catch (e) {
    console.error('level49 info', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

// POST /api/braintwist/level49/answer  { playerId, guess }
router.post('/answer', async (req, res) => {
  try {
    const { playerId } = req.body || {};
    const guess = clean(req.body && req.body.guess);
    if (!playerId || !guess) return res.status(400).json({ ok: false, error: 'playerId & guess required' });

    const cfg = await db.getConfig();
    // answer column may hold several accepted words, e.g. 'TIERS,TEPEE'
    const accepted = String(cfg.answer).split(',').map(clean).filter(Boolean);
    const correct = accepted.includes(guess);
    await db.recordAttempt(String(playerId), guess, correct);

    res.json({ ok: true, correct, reward: correct ? cfg.reward_hints : 0 });
  } catch (e) {
    console.error('level49 answer', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

// POST /api/braintwist/level49/hint  { playerId }  -> saves to DB, returns hint text (text only)
router.post('/hint', async (req, res) => {
  try {
    const playerId = req.body && req.body.playerId;
    if (!playerId) return res.status(400).json({ ok: false, error: 'playerId required' });

    const hint = db.LEVEL49_HINT;
    const hintsUsed = await db.saveHint(String(playerId), hint);
    res.json({ ok: true, free: true, cost: 0, hint, hintsUsed });
  } catch (e) {
    console.error('level49 hint', e);
    res.status(500).json({ ok: false, error: 'server error', message: 'Could not load the hint' });
  }
});

// POST /api/braintwist/level49/skip  { playerId, hints }
router.post('/skip', async (req, res) => {
  try {
    const { playerId, hints } = req.body || {};
    if (!playerId) return res.status(400).json({ ok: false, error: 'playerId required' });

    const cfg = await db.getConfig();
    if (Number(hints) < cfg.skip_cost) {
      return res.json({ ok: false, error: 'not_enough_hints', cost: cfg.skip_cost });
    }
    await db.recordSkip(String(playerId));
    res.json({ ok: true, cost: cfg.skip_cost });
  } catch (e) {
    console.error('level49 skip', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

module.exports = router;