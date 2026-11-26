
const express = require('express');
const db = require('../data/level50Db');

const router = express.Router();

// replay the switch moves on the server -> resulting bulbs
function replay(cfg, moves) {
  let bulbs = [0, 0, 0];
  const state = [false, false, false, false];
  for (const m of (moves || []).slice(0, 200)) {
    const s = Number(m && m.s);
    if (!Number.isInteger(s) || s < 0 || s >= cfg.patterns.length) continue;
    const on = !!m.on;
    if (state[s] === on) continue;
    state[s] = on;
    bulbs = cfg.patterns[s][on ? 'on' : 'off'].slice();
  }
  return bulbs;
}

router.get('/info', async (req, res) => {
  try {
    const playerId = String(req.query.playerId || '');
    if (!playerId) return res.status(400).json({ ok: false, error: 'playerId required' });
    const cfg = await db.getConfig();
    if (!cfg) return res.status(500).json({ ok: false, error: 'level50 config missing' });
    const progress = await db.ensureProgress(playerId);
    res.json({
      ok: true, level: 50, question: cfg.question, bulbs: 3, switches: cfg.patterns,
      clueCost: 0, skipCost: cfg.skipCost, solved: !!progress.solved, cluesUsed: progress.clues_used,
    });
  } catch (e) {
    console.error('level50 info', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

// POST /progress { playerId, moves } -> when two bulbs are ON: save stage in DB + send the hint
router.post('/progress', async (req, res) => {
  try {
    const { playerId, moves } = req.body || {};
    if (!playerId || !Array.isArray(moves)) {
      return res.status(400).json({ ok: false, error: 'playerId & moves required' });
    }
    const cfg = await db.getConfig();
    const bulbs = replay(cfg, moves);
    const stage = bulbs.filter((b) => b === 1).length === 2 ? 'two_on' : 'start';
    await db.recordStage(String(playerId), stage);
    res.json({ ok: true, stage, bulbs, hint: stage === 'two_on' ? cfg.twoOnHint : '' });
  } catch (e) {
    console.error('level50 progress', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

router.post('/answer', async (req, res) => {
  try {
    const { playerId, moves, dragged } = req.body || {};
    if (!playerId || !Array.isArray(moves)) {
      return res.status(400).json({ ok: false, error: 'playerId & moves required' });
    }
    const cfg = await db.getConfig();
    const bulbs = replay(cfg, moves);
    const correct = !!dragged && cfg.needOn.every((i) => bulbs[i] === 1);
    await db.recordAttempt(String(playerId), moves.slice(0, 200), correct);
    res.json({ ok: true, correct, reward: correct ? cfg.rewardHints : 0, bulbs });
  } catch (e) {
    console.error('level50 answer', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

router.post('/clue', async (req, res) => {
  try {
    const { playerId } = req.body || {};
    if (!playerId) return res.status(400).json({ ok: false, error: 'playerId required' });
    const cfg = await db.getConfig();
    await db.ensureProgress(String(playerId));
    await db.recordClue(String(playerId));
    // the only hint of this level
    res.json({ ok: true, success: true, free: true, text: cfg.twoOnHint, cost: 0 });
  } catch (e) {
    console.error('level50 clue', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

router.post('/skip', async (req, res) => {
  try {
    const { playerId, hints } = req.body || {};
    if (!playerId) return res.status(400).json({ ok: false, error: 'playerId required' });
    const cfg = await db.getConfig();
    if (Number(hints) < cfg.skipCost) {
      return res.json({ ok: false, error: 'not_enough_hints', cost: cfg.skipCost });
    }
    await db.recordSkip(String(playerId));
    res.json({ ok: true, cost: cfg.skipCost });
  } catch (e) {
    console.error('level50 skip', e);
    res.status(500).json({ ok: false, error: 'server error' });
  }
});

module.exports = router;