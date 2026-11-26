
const mysql = require('mysql2/promise');

// same database as the other levels
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'code_breaker',
  waitForConnections: true,
  connectionLimit: 10,
});

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS braintwist_level48 (
  id        INT           NOT NULL PRIMARY KEY,
  question  VARCHAR(255)  NOT NULL,
  hint      VARCHAR(255)  NULL,
  answer    INT           NOT NULL
)`;

const CREATE_HINT_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS braintwist_level48_hints (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  player_id  VARCHAR(64) NOT NULL,
  hint_text  VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_l48_hint_player (player_id)
)`;

const SELECT_LEVEL_SQL = `SELECT * FROM braintwist_level48 WHERE id = ? LIMIT 1`;

const UPSERT_LEVEL_SQL = `
INSERT INTO braintwist_level48 (id, question, hint, answer)
VALUES (?, ?, ?, ?)
ON DUPLICATE KEY UPDATE
  question = VALUES(question),
  hint = VALUES(hint),
  answer = VALUES(answer)`;

/* Level 48: the rectangles can be dragged apart -> 4 rectangles */
const ANSWER = 4;
const LEVEL48_HINT = 'Try dragging the rectangles apart and count them.';

const LEVEL_48 = {
  id: 48,
  question: 'How many rectangles are there?',
  hint: LEVEL48_HINT,
  answer: ANSWER,
};

async function initLevel48() {
  await pool.query(CREATE_TABLE_SQL);
  await pool.query(CREATE_HINT_TABLE_SQL);
  await pool.query(UPSERT_LEVEL_SQL, [
    LEVEL_48.id,
    LEVEL_48.question,
    LEVEL_48.hint,
    LEVEL_48.answer,
  ]);
  console.log('[level48] seeded, answer =', LEVEL_48.answer);
}

async function getLevel48() {
  const [rows] = await pool.query(SELECT_LEVEL_SQL, [48]);
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    question: r.question,
    hint: r.hint,
    answer: r.answer,
  };
}

// saves one hint request, returns how many hints this player has used
async function saveHint(playerId, hintText) {
  await pool.query(
    'INSERT INTO braintwist_level48_hints (player_id, hint_text) VALUES (?, ?)',
    [playerId, hintText]
  );
  const [[row]] = await pool.query(
    'SELECT COUNT(*) AS n FROM braintwist_level48_hints WHERE player_id = ?',
    [playerId]
  );
  return row.n;
}

module.exports = { pool, initLevel48, getLevel48, saveHint, CREATE_TABLE_SQL, LEVEL48_HINT };