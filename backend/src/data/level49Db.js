const pool = require('../db');

const LEVEL49_HINT = "The answer is hidden among the multiple T's.";

async function initLevel49Db() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bt_level49_config (
      id INT NOT NULL PRIMARY KEY,
      answer VARCHAR(100) NOT NULL,
      clue_cost INT NOT NULL DEFAULT 0,
      skip_cost INT NOT NULL DEFAULT 50,
      reward_hints INT NOT NULL DEFAULT 10
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bt_level49_progress (
      player_id VARCHAR(64) NOT NULL PRIMARY KEY,
      attempts INT NOT NULL DEFAULT 0,
      last_guess VARCHAR(100) NULL,
      solved TINYINT(1) NOT NULL DEFAULT 0,
      skipped TINYINT(1) NOT NULL DEFAULT 0,
      clues_used INT NOT NULL DEFAULT 0,
      solved_at DATETIME NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bt_level49_hint_log (
      id INT AUTO_INCREMENT PRIMARY KEY,
      player_id VARCHAR(64) NOT NULL,
      hint_text VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_level49_hint_player (player_id)
    )
  `);
  await pool.query(
    `INSERT IGNORE INTO bt_level49_config
     (id, answer, clue_cost, skip_cost, reward_hints)
     VALUES (1, 'TIERS', 0, 50, 10)`
  );
}

const ready = initLevel49Db();

async function getConfig() {
  await ready;
  const [rows] = await pool.query('SELECT * FROM bt_level49_config WHERE id = 1');
  return rows[0] || null;
}

async function getProgress(playerId) {
  await ready;
  const [rows] = await pool.query(
    'SELECT * FROM bt_level49_progress WHERE player_id = ?',
    [playerId]
  );
  return rows[0] || null;
}

async function ensureProgress(playerId) {
  await ready;
  await pool.query(
    'INSERT IGNORE INTO bt_level49_progress (player_id) VALUES (?)',
    [playerId]
  );
  return getProgress(playerId);
}

async function recordAttempt(playerId, guess, correct) {
  await ensureProgress(playerId);
  await pool.query(
    `UPDATE bt_level49_progress
     SET attempts = attempts + 1,
         last_guess = ?,
         solved = IF(? = 1, 1, solved),
         solved_at = IF(? = 1 AND solved_at IS NULL, NOW(), solved_at)
     WHERE player_id = ?`,
    [guess, correct ? 1 : 0, correct ? 1 : 0, playerId]
  );
  return getProgress(playerId);
}

async function recordClue(playerId) {
  await ensureProgress(playerId);
  await pool.query(
    'UPDATE bt_level49_progress SET clues_used = clues_used + 1 WHERE player_id = ?',
    [playerId]
  );
  return getProgress(playerId);
}

async function recordSkip(playerId) {
  await ensureProgress(playerId);
  await pool.query(
    'UPDATE bt_level49_progress SET skipped = 1 WHERE player_id = ?',
    [playerId]
  );
  return getProgress(playerId);
}

async function saveHint(playerId, hintText = LEVEL49_HINT) {
  await ready;
  await pool.query(
    'INSERT INTO bt_level49_hint_log (player_id, hint_text) VALUES (?, ?)',
    [playerId, hintText]
  );
  const [[row]] = await pool.query(
    'SELECT COUNT(*) AS n FROM bt_level49_hint_log WHERE player_id = ?',
    [playerId]
  );
  return Number(row.n);
}

module.exports = {
  pool,
  LEVEL49_HINT,
  initLevel49Db: () => ready,
  getConfig,
  getProgress,
  ensureProgress,
  recordAttempt,
  recordClue,
  recordSkip,
  saveHint,
};
