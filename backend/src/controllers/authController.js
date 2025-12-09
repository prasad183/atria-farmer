import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const TOKEN_EXPIRY = '12h';

function createToken(userId, role) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ sub: userId, role }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_EXPIRY,
  });
}

async function findOrCreateUser({ username, phone, password, name, role }) {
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
    return user;
  }

  user.passwordHash = User.hashPassword(password);
  user.username = normalizedUsername;
  if (phone) {
    user.phone = phone;
  }
  if (name) {
    user.name = name;
  }
  if (role) {
    user.role = role;
  }

  await user.save();
  return user;
}

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username: username.toLowerCase() });

  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const isValid = await user.verifyPassword(password);
  if (!isValid) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const token = createToken(user.id, user.role);

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      language: user.language,
    },
  });
});

export const currentUser = asyncHandler(async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      username: req.user.username,
      role: req.user.role,
      language: req.user.language,
      createdAt: req.user.createdAt,
    },
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { phone, code, name, username, password, role } = req.body || {};

  if (!code) {
    return res.status(400).json({ error: 'code required' });
  }

  if (!username || !password) {
    return res.status(400).json({ error: 'username & password required' });
  }

  const user = await findOrCreateUser({ username, phone, password, name, role });
  const token = createToken(user.id, user.role);

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      phone: user.phone,
      name: user.name,
      role: user.role,
    },
  });
});

