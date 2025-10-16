import express from 'express';
import db from '../db.js';

const router = express.Router();

// Get all todos
router.get('/', (req, res) => {
  try {
    const getTodos = db.prepare('SELECT * FROM todos WHERE user_id = ?');
    const todos = getTodos.all(req.userId);
    res.json(todos);
  } catch {
    res.status(500).json({ message: 'Failed to get todos' });
  }
});

// Create a new todo
router.post('/', (req, res) => {
  const { task } = req.body;
  if (!task) return res.status(400).json({ message: 'Task is required' });

  try {
    const insertTodo = db.prepare('INSERT INTO todos (user_id, task) VALUES (?, ?)');
    const result = insertTodo.run(req.userId, task);
    res.json({ id: result.lastInsertRowid, task, completed: 0 });
  } catch {
    res.status(500).json({ message: 'Failed to create todo' });
  }
});

// Update todo
router.put('/:id', (req, res) => {
  const { completed } = req.body;
  const { id } = req.params;

  try {
    const updateTodo = db.prepare('UPDATE todos SET completed = ? WHERE id = ? AND user_id = ?');
    const info = updateTodo.run(completed, id, req.userId);
    if (info.changes === 0) return res.status(404).json({ message: 'Todo not found or not owned by user' });

    res.json({ message: 'Todo updated', id, completed });
  } catch {
    res.status(500).json({ message: 'Failed to update todo' });
  }
});

// Delete todo
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleteTodo = db.prepare('DELETE FROM todos WHERE id = ? AND user_id = ?');
    const info = deleteTodo.run(id, req.userId);
    if (info.changes === 0) return res.status(404).json({ message: 'Todo not found or not owned by user' });

    res.json({ message: 'Todo deleted' });
  } catch {
    res.status(500).json({ message: 'Failed to delete todo' });
  }
});

export default router;

