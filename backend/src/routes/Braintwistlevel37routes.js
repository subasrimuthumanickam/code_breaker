
const express = require("express");
const db = require("../data/level37Db");
const router = express.Router();

// GET /api/braintwist/level37  -> question + counter range (answer is never sent)
router.get("/", async (req, res, next) => {
  try {
    const lv = await db.getLevel();
    if (!lv) return res.status(404).json({ success: false, error: "Level 37 not found" });
    res.json({
      success: true,
      level: 37,
      question: lv.question,
      min: lv.min_value,
      max: lv.max_value,
    });
  } catch (e) { next(e); }
});

// POST /api/braintwist/level37/submit   body: { playerId, answer }
router.post("/submit", async (req, res, next) => {
  try {
    const playerId = Number(req.body.playerId);
    const answer = Number(req.body.answer);
    if (!Number.isInteger(playerId) || !Number.isInteger(answer)) {
      return res.status(400).json({ success: false, error: "playerId and answer must be numbers" });
    }
    const lv = await db.getLevel();
    const correct = answer === lv.answer;
    const attempts = await db.saveAttempt(playerId, answer, correct);
    res.json({
      success: true,
      correct,
      attempts,
      message: correct ? "Correct! 5 brothers + 1 sister = 6" : "Not quite. Try again!",
    });
  } catch (e) { next(e); }
});

// POST /api/braintwist/level37/clue
router.post("/clue", async (req, res, next) => {
  try {
    if (!req.body?.playerId) {
      return res.status(400).json({ success: false, error: "playerId required" });
    }
    const lv = await db.getLevel();
    res.json({ success: true, free: true, cost: 0, clue: lv.clue });
  } catch (e) { next(e); }
});

module.exports = router;