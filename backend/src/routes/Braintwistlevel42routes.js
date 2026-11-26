
// const express = require('express');
// const {
//   LAYOUT,
//   getTotalSlices,
//   initLevel42Tables,
//   saveAttempt,
//   getProgress,
// } = require('../data/level42Db'); // '../data/' because this file is in src/routes

// const router = express.Router();

// initLevel42Tables().catch((e) => console.error('Level42 table init failed:', e));

// const getPlayerId = (req) => req.body?.playerId || req.query?.playerId;

// // GET /api/braintwist/level42/config?playerId=1   (answer is NOT sent)
// router.get('/config', async (req, res) => {
//   try {
//     const playerId = getPlayerId(req);
//     const progress = playerId ? await getProgress(String(playerId)) : { completed: 0, attempts: 0 };
//     return res.json({
//       success: true,
//       data: {
//         level: 42,
//         question: 'How many pizza slices do we have?',
//         slices: LAYOUT,
//         completed: !!progress.completed,
//         attempts: progress.attempts,
//       },
//     });
//   } catch (e) {
//     console.error(e);
//     return res.status(500).json({ success: false, message: 'Server error' });
//   }
// });

// // POST /api/braintwist/level42/submit  { playerId, answer, draggedCount }
// router.post('/submit', async (req, res) => {
//   try {
//     const playerId = getPlayerId(req);
//     const answer = Number(req.body.answer);
//     const draggedCount = Number(req.body.draggedCount) || 0;

//     if (!playerId) {
//       return res.status(400).json({ success: false, message: 'playerId is required' });
//     }
//     if (!Number.isInteger(answer) || answer < 0 || answer > 99) {
//       return res.status(400).json({ success: false, message: 'Invalid answer' });
//     }

//     const isCorrect = answer === getTotalSlices(); // 9
//     await saveAttempt({ userId: String(playerId), answer, isCorrect, draggedCount });
//     const progress = await getProgress(String(playerId));

//     return res.json({
//       success: true,
//       data: {
//         correct: isCorrect,
//         attempts: progress.attempts,
//         message: isCorrect ? 'Correct! 🍕' : 'Not quite. Try again!',
//       },
//     });
//   } catch (e) {
//     console.error(e);
//     return res.status(500).json({ success: false, message: 'Server error' });
//   }
// });

// module.exports = router;
const express = require('express');
const level42Db = require('../data/level42Db'); // '../data/' because this file is in src/routes

const {
  pool,
  LAYOUT,
  getTotalSlices,
  initLevel42Tables,
  saveAttempt,
  getProgress,
} = level42Db;

const router = express.Router();

if (typeof initLevel42Tables === 'function') {
  initLevel42Tables().catch((e) => console.error('Level42 table init failed:', e));
} else {
  console.error('level42Db.js does not export initLevel42Tables. Check its module.exports.');
}

const getPlayerId = (req) => req.body?.playerId || req.query?.playerId;

const LEVEL42_HINT = 'Some slices may be hiding behind other slices.';

let hintTableReady = false;
async function ensureHintTable() {
  if (hintTableReady) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS bt_level42_hint_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    hint_text VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_l42_hint_user (user_id))`);
  hintTableReady = true;
}

// GET /api/braintwist/level42/config?playerId=1   (answer is NOT sent)
router.get('/config', async (req, res) => {
  try {
    const playerId = getPlayerId(req);
    const progress = playerId ? await getProgress(String(playerId)) : { completed: 0, attempts: 0 };
    return res.json({
      success: true,
      data: {
        level: 42,
        question: 'How many pizza slices do we have?',
        slices: LAYOUT,
        completed: !!progress.completed,
        attempts: progress.attempts,
      },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/braintwist/level42/submit  { playerId, answer, draggedCount }
router.post('/submit', async (req, res) => {
  try {
    const playerId = getPlayerId(req);
    const answer = Number(req.body.answer);
    const draggedCount = Number(req.body.draggedCount) || 0;

    if (!playerId) {
      return res.status(400).json({ success: false, message: 'playerId is required' });
    }
    if (!Number.isInteger(answer) || answer < 0 || answer > 99) {
      return res.status(400).json({ success: false, message: 'Invalid answer' });
    }

    const isCorrect = answer === getTotalSlices(); // 9
    await saveAttempt({ userId: String(playerId), answer, isCorrect, draggedCount });
    const progress = await getProgress(String(playerId));

    return res.json({
      success: true,
      data: {
        correct: isCorrect,
        attempts: progress.attempts,
        message: isCorrect ? 'Correct! 🍕' : 'Not quite. Try again!',
      },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/braintwist/level42/hint  { playerId }  -> saves to DB, returns JSON (text only)
router.post('/hint', async (req, res) => {
  try {
    const playerId = getPlayerId(req);
    if (!playerId) {
      return res.status(400).json({ success: false, message: 'playerId is required' });
    }
    await ensureHintTable();
    await pool.query(
      'INSERT INTO bt_level42_hint_log (user_id, hint_text) VALUES (?, ?)',
      [String(playerId), LEVEL42_HINT]
    );
    const [[row]] = await pool.query(
      'SELECT COUNT(*) AS n FROM bt_level42_hint_log WHERE user_id = ?',
      [String(playerId)]
    );
    return res.json({ success: true, hint: LEVEL42_HINT, hintsUsed: row.n });
  } catch (e) {
    console.error('Level42 hint error:', e);
    return res.status(500).json({ success: false, message: 'Could not load the hint' });
  }
});

module.exports = router;