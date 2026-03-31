const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database(path.join(__dirname, 'todos.db'), (err) => {
  if (err) {
    console.error('Failed to open database:', err.message);
    process.exit(1);
  }

  db.run(
    `CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0
    )`,
    (createErr) => {
      if (createErr) {
        console.error('Failed to create todos table:', createErr.message);
        process.exit(1);
      }
    }
  );
});

app.get('/api/todos', (req, res) => {
  db.all('SELECT id, text, done FROM todos ORDER BY id DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows.map((row) => ({ ...row, done: Boolean(row.done) })));
  });
});

app.post('/api/todos', (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Todo text is required.' });
  }

  const trimmed = text.trim();
  db.run('INSERT INTO todos (text, done) VALUES (?, 0)', [trimmed], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, text: trimmed, done: false });
  });
});

app.put('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const { text, done } = req.body;

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Todo text is required.' });
  }

  const doneValue = done ? 1 : 0;
  db.run(
    'UPDATE todos SET text = ?, done = ? WHERE id = ?',
    [text.trim(), doneValue, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Todo not found.' });
      }
      res.json({ id: Number(id), text: text.trim(), done: Boolean(doneValue) });
    }
  );
});

app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM todos WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Todo not found.' });
    }
    res.status(204).end();
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
