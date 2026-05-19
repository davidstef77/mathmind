const express = require('express');
const router = express.Router();
const Lesson = require('../models/Lesson');

// GET /api/lessons - toate lecțiile
router.get('/', async (req, res) => {
  try {
    const lessons = await Lesson.find().sort({ savedAt: -1 });
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/lessons/:id - o lecție specifică
router.get('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findOne({ id: req.params.id });
    if (!lesson) return res.status(404).json({ error: 'Lecție negăsită' });
    res.json(lesson);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/lessons - salvează lecție nouă
router.post('/', async (req, res) => {
  try {
    const lessonData = {
      ...req.body,
      id: req.body.id || Date.now().toString(),
      savedAt: new Date().toISOString(),
    };
    const lesson = await Lesson.findOneAndUpdate(
      { id: lessonData.id },
      lessonData,
      { upsert: true, new: true }
    );
    res.status(201).json(lesson);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/lessons/:id - șterge lecție
router.delete('/:id', async (req, res) => {
  try {
    await Lesson.findOneAndDelete({ id: req.params.id });
    res.json({ message: 'Lecție ștearsă' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
