const express = require('express');

let db;
try {
  db = require('../data/level41Db');
} catch (e) {
  if (e.code !== 'MODULE_NOT_FOUND') throw e;
  db = require('./level41Db');
}

const {
  initLevel41Db,
  getLevel41,
  submitAnswer,
  useHint,
  skipLevel,
} = db;

const router = express.Router();

initLevel41Db().catch((e) =>
  console.error('Level41 DB init failed:', e.message)
);

function getUserId(req) {
  const raw =
    req.body?.playerId ??
    req.query?.playerId ??
    req.body?.userId ??
    req.query?.userId ??
    req.headers['x-user-id'];
  const id = parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : 1;
}

function sendError(res, message, status = 500) {
  return res.status(status).json({
    success: false,
    error: 'SERVER_ERROR',
    message,
  });
}

router.get('/', async (req, res) => {
  try {
    const state = await getLevel41(getUserId(req));
    return res.json({ success: true, state });
  } catch (e) {
    console.error('Level41 state error:', e);
    return sendError(res, 'Could not load Level 41');
  }
});

router.post('/answer', async (req, res) => {
  try {
    const guess = String(req.body?.guess ?? '').trim();
    if (!guess) {
      return res.status(400).json({
        success: false,
        error: 'GUESS_REQUIRED',
        message: 'answer is required',
      });
    }
    const out = await submitAnswer(getUserId(req), guess);
    return res.json({ success: true, ...out });
  } catch (e) {
    console.error('Level41 answer error:', e);
    return sendError(res, 'Could not submit the answer');
  }
});

router.post('/hint', async (req, res) => {
  try {
    const out = await useHint(getUserId(req));
    return res.status(out.ok ? 200 : 400).json({
      success: out.ok,
      ...out,
    });
  } catch (e) {
    console.error('Level41 hint error:', e);
    return sendError(res, 'Could not load the hint');
  }
});

router.post('/skip', async (req, res) => {
  try {
    const out = await skipLevel(getUserId(req));
    return res.status(out.ok ? 200 : 400).json({
      success: out.ok,
      ...out,
    });
  } catch (e) {
    console.error('Level41 skip error:', e);
    return sendError(res, 'Could not skip Level 41');
  }
});

module.exports = router;
