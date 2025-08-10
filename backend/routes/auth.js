const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('../models');

// tiny helper: sync DB (for demo)
(async () => { await db.sequelize.sync(); })();

// register (admin can create users via admin UI; this is demo register)
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if(!email || !password) return res.status(400).json({ error: 'email & password required' });
  const hash = await bcrypt.hash(password, 10);
  try{
    const user = await db.User.create({ name, email, password_hash: hash, role });
    res.json({ id: user.id, email: user.email });
  }catch(err){
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await db.User.findOne({ where: { email } });
  if(!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if(!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '12h' });
  res.json({ token, role: user.role, user: { id: user.id, name: user.name, email: user.email } });
});

module.exports = router;