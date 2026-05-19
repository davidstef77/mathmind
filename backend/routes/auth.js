const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const SECRET = process.env.JWT_SECRET || 'mathmind_secret_key_2024';
const signToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, SECRET, { expiresIn: '30d' });

const updateStreak = async (user) => {
  const now = new Date();
  if (!user.lastActiveDate) {
    user.streak = 1;
    user.lastActiveDate = now;
    return await user.save();
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const last = new Date(user.lastActiveDate.getFullYear(), user.lastActiveDate.getMonth(), user.lastActiveDate.getDate());
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    user.streak = (user.streak || 0) + 1; // Consecutive day
  } else if (diffDays > 1) {
    user.streak = 1; // Streak lost
  }
  
  user.lastActiveDate = now;
  return await user.save();
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, clasa } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Nume, email și parolă sunt obligatorii.' });
    if (await User.findOne({ email }))
      return res.status(409).json({ error: 'Email-ul este deja înregistrat.' });

    const user = await User.create({ name, email, password, clasa });
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email și parolă obligatorii.' });

    let user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ error: 'Email sau parolă incorecte.' });

    user = await updateStreak(user);
    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me — profil curent
router.get('/me', authMiddleware, async (req, res) => {
  try {
    let user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Utilizator negăsit.' });
    
    user = await updateStreak(user);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/auth/me — actualizează profilul
router.patch('/me', authMiddleware, async (req, res) => {
  try {
    const { name, clasa, materii, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, clasa, materii, avatar },
      { new: true, runValidators: true }
    );
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/auth/achievements — adaugă realizări noi (fără duplicate)
router.patch('/achievements', authMiddleware, async (req, res) => {
  try {
    const { achievementIds } = req.body; // array de string-uri
    if (!Array.isArray(achievementIds))
      return res.status(400).json({ error: 'achievementIds trebuie să fie un array.' });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { earnedAchievements: { $each: achievementIds } } },
      { new: true }
    );
    res.json({ earnedAchievements: user.earnedAchievements });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/achievements — returnează realizările câștigate
router.get('/achievements', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('earnedAchievements');
    res.json({ earnedAchievements: user?.earnedAchievements || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
