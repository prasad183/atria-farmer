import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import os from 'os';
import mongoose from 'mongoose';

const USERS = {
  rama: { id: '1', username: 'rama', password: 'farmer123', name: 'Rama', role: 'farmer' },
  devi: { id: '2', username: 'devi', password: 'leader123', name: 'Devi', role: 'podLeader' },
};

const attendanceStore = new Map();

function getUserFromToken(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const prefix = 'Bearer ';
  if (!authHeader.startsWith(prefix)) return null;
  const token = authHeader.slice(prefix.length);
  const username = token.replace('mock-token-', '');
  return USERS[username];
}

function requireMockAuth(req, res, next) {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: 'Invalid or missing token' });
  }
  req.user = user;
  return next();
}

function getDateKey(input) {
  const date = input ? new Date(input) : new Date();
  if (Number.isNaN(date.valueOf())) {
    return null;
  }
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

function getAttendanceRecord(userId, dateKey, createIfMissing = false) {
  const id = `${userId}-${dateKey}`;
  let record = attendanceStore.get(id);
  if (!record && createIfMissing) {
    record = {
      id,
      user: userId,
      date: dateKey,
      checkInAt: null,
      checkOutAt: null,
    };
    attendanceStore.set(id, record);
  }
  return record ?? null;
}

function serializeAttendance(record) {
  if (!record) return null;
  return {
    id: record.id,
    user: record.user,
    date: record.date,
    checkInAt: record.checkInAt,
    checkOutAt: record.checkOutAt,
  };
}

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    endpoints: ['/health', '/api/auth/login', '/api/attendance'],
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Handle favicon requests to prevent 404 errors in logs
app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

function handleLogin(req, res) {
  const { username, password, role } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username & password required' });
  }

  const normalized = String(username).trim().toLowerCase();
  const account = USERS[normalized];
  if (!account || account.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = `mock-token-${account.username}`;
  res.setHeader('Authorization', `Bearer ${token}`);

  return res.json({
    token,
    user: {
      id: account.id,
      username: account.username,
      name: account.name,
      role: role ?? account.role,
    },
  });
}

function handleCurrentUser(req, res) {
  return res.json({
    user: {
      id: req.user.id,
      username: req.user.username,
      name: req.user.name,
      role: req.user.role,
    },
  });
}

app.post('/auth/login', handleLogin);
app.post('/api/auth/login', handleLogin);

app.get('/auth/me', requireMockAuth, handleCurrentUser);
app.get('/api/auth/me', requireMockAuth, handleCurrentUser);

app.get('/api/attendance', requireMockAuth, (req, res) => {
  const dateKey = req.query.date ? getDateKey(req.query.date) : getDateKey();
  if (!dateKey) {
    return res.status(400).json({ error: 'Invalid date' });
  }
  const record = getAttendanceRecord(req.user.id, dateKey);
  return res.json({ attendance: serializeAttendance(record) });
});

app.post('/api/attendance/check-in', requireMockAuth, (req, res) => {
  const timestamp = req.body?.timestamp ? new Date(req.body.timestamp) : new Date();
  if (Number.isNaN(timestamp.valueOf())) {
    return res.status(400).json({ error: 'Invalid timestamp' });
  }
  const dateKey = getDateKey(timestamp);
  const record = getAttendanceRecord(req.user.id, dateKey, true);
  if (record.checkInAt && !record.checkOutAt) {
    return res.status(400).json({ error: 'Already checked in for this date' });
  }
  record.checkInAt = timestamp.toISOString();
  record.checkOutAt = null;
  attendanceStore.set(record.id, record);
  return res.json({ attendance: serializeAttendance(record) });
});

app.post('/api/attendance/check-out', requireMockAuth, (req, res) => {
  const timestamp = req.body?.timestamp ? new Date(req.body.timestamp) : new Date();
  if (Number.isNaN(timestamp.valueOf())) {
    return res.status(400).json({ error: 'Invalid timestamp' });
  }
  const dateKey = getDateKey(timestamp);
  const record = getAttendanceRecord(req.user.id, dateKey);
  if (!record || !record.checkInAt) {
    return res.status(400).json({ error: 'Check-in required before check-out' });
  }
  if (record.checkOutAt) {
    return res.status(400).json({ error: 'Already checked out for this date' });
  }
  record.checkOutAt = timestamp.toISOString();
  attendanceStore.set(record.id, record);
  return res.json({ attendance: serializeAttendance(record) });
});

app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`,
    availableRoutes: [
      'GET /health',
      'GET /',
      'POST /auth/login',
      'POST /api/auth/login',
      'GET /api/auth/me',
      'GET /api/attendance',
      'POST /api/attendance/check-in',
      'POST /api/attendance/check-out'
    ]
  });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/atria-farmer';

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    // eslint-disable-next-line no-console
    console.log('✅ MongoDB connected');

    const server = app.listen(PORT, '0.0.0.0', () => {
      const nets = os.networkInterfaces();
      const ips = Object.values(nets)
        .flat()
        .filter(Boolean)
        .filter((n) => n.family === 'IPv4' && !n.internal)
        .map((n) => n.address);
      // eslint-disable-next-line no-console
      console.log(`🚀 Server running on port ${PORT}`);
      // eslint-disable-next-line no-console
      console.log(`🌐 Local:    http://localhost:${PORT}`);
      // eslint-disable-next-line no-console
      console.log(`🤖 Emulator: http://10.0.2.2:${PORT}`);
      ips.forEach((ip) => {
        // eslint-disable-next-line no-console
        console.log(`📶 On LAN:  http://${ip}:${PORT}`);
      });
    });

    server.on('error', (error) => {
      // eslint-disable-next-line no-console
      console.error('Server error:', error);
      process.exit(1);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Failed to connect to MongoDB', error);
    process.exit(1);
  }
}

startServer();

process.on('unhandledRejection', (reason) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled promise rejection:', reason);
  process.exit(1);
});

