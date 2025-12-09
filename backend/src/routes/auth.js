import { Router } from 'express';
import User from '../models/User.js';

const router = Router();

router.post('/send-otp', (req, res) => {
  const { phone } = req.body || {};
  if (!phone) return res.status(400).json({ error: 'phone required' });
  return res.json({ success: true, message: 'OTP sent (mock)' });
});

router.post('/verify-otp', async (req, res) => {
  const { phone, code, name, username, password, role } = req.body || {};
  if (!phone || !code) return res.status(400).json({ error: 'phone & code required' });

  if (!username || !password) {
    return res.status(400).json({ error: 'username & password required' });
  }

  try {
    const normalizedUsername = username.trim().toLowerCase();
    let user = await User.findOne({ username: normalizedUsername });

    if (!user && phone) {
      user = await User.findOne({ phone });
    }

    if (!user) {
      user = await User.create({
        username: normalizedUsername,
        passwordHash: User.hashPassword(password),
        phone,
        name: name || normalizedUsername,
        role: role || 'farmer',
      });
    } else {
      user.passwordHash = User.hashPassword(password);
      user.username = normalizedUsername;
      user.phone = phone || user.phone;
      if (name) user.name = name;
      if (role) user.role = role;
      await user.save();
    }

    res.json({
      token: 'mock-token',
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to verify OTP', error);
    res.status(500).json({ error: 'failed to verify otp' });
  }
});

router.post('/login', async (req, res) => {
  // eslint-disable-next-line no-console
  console.log('DEBUG login body:', req.body);
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username & password required' });
  }

  try {
    const normalizedUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: normalizedUsername });
    if (!user) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    const validPassword = await user.verifyPassword(password);
    if (!validPassword) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    res.json({
      token: 'mock-token',
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to login', error);
    res.status(500).json({ error: 'failed to login' });
  }
});

export default router;

