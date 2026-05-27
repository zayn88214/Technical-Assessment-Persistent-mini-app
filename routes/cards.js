const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET /api/cards - Get all flashcards, optionally filtered by difficulty
router.get('/', (req, res) => {
  const { difficulty } = req.query;

  if (difficulty) {
    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      return res.status(400).json({ error: 'Invalid difficulty level parameter.' });
    }
    db.all('SELECT * FROM flashcards WHERE difficulty = ? ORDER BY createdAt DESC', [difficulty], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error reading flashcards.' });
      }
      res.json(rows);
    });
  } else {
    db.all('SELECT * FROM flashcards ORDER BY createdAt DESC', [], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error reading flashcards.' });
      }
      res.json(rows);
    });
  }
});

// GET /api/cards/study-hard - Study hard cards mode (returns only "Hard" difficulty cards)
router.get('/study-hard', (req, res) => {
  db.all('SELECT * FROM flashcards WHERE difficulty = "Hard" ORDER BY createdAt DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error retrieving Hard flashcards.' });
    }
    res.json(rows);
  });
});

// POST /api/cards - Create a flashcard
router.post('/', (req, res) => {
  let { question, answer, difficulty } = req.body;

  // Trim whitespace
  question = typeof question === 'string' ? question.trim() : '';
  answer = typeof answer === 'string' ? answer.trim() : '';
  difficulty = typeof difficulty === 'string' ? difficulty.trim() : 'Medium';

  // Edge Case Handling: Prevent empty flashcards
  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and answer cannot be empty or solely whitespace.' });
  }

  // Validate difficulty
  if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
    return res.status(400).json({ error: 'Difficulty must be Easy, Medium, or Hard.' });
  }

  // Reject duplicate submissions (same question & answer)
  db.get(
    'SELECT id FROM flashcards WHERE question = ? AND answer = ?',
    [question, answer],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database validation check failed.' });
      }
      if (row) {
        return res.status(409).json({ error: 'A flashcard with this exact question and answer already exists.' });
      }

      // Insert card
      const query = 'INSERT INTO flashcards (question, answer, difficulty) VALUES (?, ?, ?)';
      db.run(query, [question, answer, difficulty], function (err2) {
        if (err2) {
          return res.status(500).json({ error: 'Failed to create flashcard.' });
        }
        res.status(201).json({
          id: this.lastID,
          question,
          answer,
          difficulty,
          createdAt: new Date().toISOString()
        });
      });
    }
  );
});

// PUT /api/cards/:id - Edit an existing flashcard
router.put('/:id', (req, res) => {
  const { id } = req.params;
  let { question, answer, difficulty } = req.body;

  // Trim whitespace
  question = typeof question === 'string' ? question.trim() : '';
  answer = typeof answer === 'string' ? answer.trim() : '';
  difficulty = typeof difficulty === 'string' ? difficulty.trim() : '';

  // Prevent empty values on edit
  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and answer cannot be empty or solely whitespace.' });
  }

  if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
    return res.status(400).json({ error: 'Difficulty must be Easy, Medium, or Hard.' });
  }

  // Ensure card exists and check duplicates excluding the current card
  db.get('SELECT id FROM flashcards WHERE id = ?', [id], (err, cardRow) => {
    if (err) {
      return res.status(500).json({ error: 'Database check failed.' });
    }
    if (!cardRow) {
      return res.status(404).json({ error: 'Flashcard not found.' });
    }

    db.get(
      'SELECT id FROM flashcards WHERE question = ? AND answer = ? AND id != ?',
      [question, answer, id],
      (err2, dupRow) => {
        if (err2) {
          return res.status(500).json({ error: 'Database validation check failed.' });
        }
        if (dupRow) {
          return res.status(409).json({ error: 'Another flashcard with this exact question and answer already exists.' });
        }

        const updateQuery = 'UPDATE flashcards SET question = ?, answer = ?, difficulty = ? WHERE id = ?';
        db.run(updateQuery, [question, answer, difficulty, id], (err3) => {
          if (err3) {
            return res.status(500).json({ error: 'Failed to update flashcard.' });
          }
          res.json({ id: Number(id), question, answer, difficulty });
        });
      }
    );
  });
});

// DELETE /api/cards/:id - Delete a flashcard
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT id FROM flashcards WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error checking flashcard.' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Flashcard not found.' });
    }

    db.run('DELETE FROM flashcards WHERE id = ?', [id], (err2) => {
      if (err2) {
        return res.status(500).json({ error: 'Failed to delete flashcard.' });
      }
      res.json({ message: 'Flashcard deleted successfully.', id: Number(id) });
    });
  });
});

module.exports = router;
