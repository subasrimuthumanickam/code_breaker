
const express = require('express');
let db;
try {
  db = require('../data/level46Db');
} catch (e) {
  if (e.code !== 'MODULE_NOT_FOUND') throw e;
  db = require('./level46Db');
}
const { initLevel46, getLevel46, saveHint, LEVEL46_HINT } = db;

const router = express.Router();

initLevel46().catch((e) => console.error('[level46] init failed', e));

const getPlayerId = (req) => req.body?.playerId || req.query?.playerId;

// GET /  -> level data (solution is NOT sent)
router.get('/', async (req, res) => {
  try {
    const lv = await getLevel46();
    if (!lv) return res.status(404).json({ success: false, message: 'Level not found' });
    const { solutionIds, ...safe } = lv;
    res.json({ success: true, data: safe });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /check  body: { removedIds: string[] }
router.post('/check', async (req, res) => {
  try {
    const lv = await getLevel46();
    if (!lv) return res.status(404).json({ success: false, message: 'Level not found' });

    const removedIds = req.body && req.body.removedIds;
    if (!Array.isArray(removedIds)) {
      return res.status(400).json({ success: false, message: 'removedIds must be an array' });
    }

    const unique = [...new Set(removedIds)];
    const validIds = new Set(lv.sticks.map((s) => s.id));
    if (unique.length !== removedIds.length || !unique.every((id) => validIds.has(id))) {
      return res.status(400).json({ success: false, message: 'Invalid stick ids' });
    }

    const solution = new Set(lv.solutionIds);
    const correct =
      unique.length === lv.removeCount &&
      unique.length === solution.size &&
      unique.every((id) => solution.has(id));

    res.json({
      success: true,
      correct,
      removedCount: unique.length,
      resultText: '',
      message: correct ? 'Correct!' : 'Wrong, try again',
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /solution -> ids to remove (kept for compatibility, the screen no longer uses it)
router.get('/solution', async (req, res) => {
  try {
    const lv = await getLevel46();
    if (!lv) return res.status(404).json({ success: false, message: 'Level not found' });
    res.json({ success: true, data: { solutionIds: lv.solutionIds } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /hint  body: { playerId }  -> saves to DB, returns the hint text as JSON
router.post('/hint', async (req, res) => {
  try {
    const playerId = getPlayerId(req);
    if (!playerId) {
      return res.status(400).json({ success: false, message: 'playerId is required' });
    }
    const lv = await getLevel46();
    const hint = (lv && lv.hint) || LEVEL46_HINT;
    const hintsUsed = await saveHint(String(playerId), hint);
    res.json({ success: true, data: { hint, hintsUsed } });
  } catch (e) {
    console.error('[level46] hint error', e);
    res.status(500).json({ success: false, message: 'Could not load the hint' });
  }
});

module.exports = router;