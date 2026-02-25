const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const fs = require("fs");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20
});
app.use(limiter);

const db = new sqlite3.Database("./chat.db");

const docs = JSON.parse(fs.readFileSync("./docs.json"));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT,
      role TEXT,
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

function findAnswer(question) {
  const lower = question.toLowerCase();

  for (let doc of docs) {
    if (lower.includes(doc.title.toLowerCase())) {
      return doc.content;
    }
  }

  return "Sorry, I don’t have information about that.";
}

app.post("/api/chat", (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ error: "sessionId and message required" });
  }

  db.run(`INSERT OR IGNORE INTO sessions (id) VALUES (?)`, [sessionId]);

  db.run(
    `INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)`,
    [sessionId, "user", message]
  );

  const reply = findAnswer(message);

  db.run(
    `INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)`,
    [sessionId, "assistant", reply]
  );

  db.run(
    `UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [sessionId]
  );

  res.json({
    reply,
    tokensUsed: message.length + reply.length
  });
});

app.get("/api/conversations/:sessionId", (req, res) => {
  db.all(
    `SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC`,
    [req.params.sessionId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(rows);
    }
  );
});

app.get("/api/sessions", (req, res) => {
  db.all(
    `SELECT * FROM sessions ORDER BY updated_at DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(rows);
    }
  );
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});