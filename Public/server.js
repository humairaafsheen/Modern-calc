
const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Database
const db = new Database("calculator.db");

db.prepare(`
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expression TEXT NOT NULL,
    result TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// Save calculation
app.post("/api/history", (req, res) => {
  const { expression, result } = req.body;

  if (
    typeof expression !== "string" ||
    typeof result !== "string" ||
    !expression.trim() ||
    !result.trim()
  ) {
    return res.status(400).json({ error: "Invalid calculation" });
  }

  const insert = db.prepare(
    "INSERT INTO history (expression, result) VALUES (?, ?)"
  );

  const info = insert.run(expression, result);

  res.json({ success: true, id: info.lastInsertRowid });
});

// Get calculation history
app.get("/api/history", (req, res) => {
  const history = db.prepare(
    "SELECT * FROM history ORDER BY id DESC LIMIT 50"
  ).all();

  res.json(history);
});

// Clear history
app.delete("/api/history", (req, res) => {
  db.prepare("DELETE FROM history").run();
  res.json({ success: true });
});

// Start server
app.listen(PORT, () => {
  console.log(`Calculator running at http://localhost:${PORT}`);
});
