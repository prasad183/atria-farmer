import { Router } from 'express';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';

const router = Router();

function getDateKey(input) {
  const date = input ? new Date(input) : new Date();
  if (Number.isNaN(date.valueOf())) {
    throw new Error('Invalid date');
  }
  date.setHours(0, 0, 0, 0);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function ensureUser({ phone, username, name }) {
  let user = null;

  if (username) {
    user = await User.findOne({ username: username.trim().toLowerCase() });
  }

  if (!user && phone) {
    user = await User.findOne({ phone });
  }

  if (!user) {
    const error = new Error('user not found');
    error.status = 404;
    throw error;
  }

  if (name && user.name !== name) {
    user.name = name;
    await user.save();
  }
  return user;
}

function serializeAttendance(attendance, user) {
  return {
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
    },
    attendance: attendance
      ? {
          id: attendance.id,
          date: attendance.date,
          checkInAt: attendance.checkInAt ? attendance.checkInAt.toISOString() : null,
          checkOutAt: attendance.checkOutAt ? attendance.checkOutAt.toISOString() : null,
        }
      : null,
  };
}

router.get('/', async (req, res) => {
  try {
    const { phone, username, date } = req.query;
    if (!phone && !username) {
      return res.status(400).json({ error: 'phone or username required' });
    }

    const user = await ensureUser({ phone, username, name: req.query.name });
    const dateKey = getDateKey(date);

    const attendance = await Attendance.findOne({ user: user._id, date: dateKey });
    return res.json(serializeAttendance(attendance, user));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to get attendance', error);
    if (error.status === 404) {
      return res.status(404).json({ error: 'user not found' });
    }
    return res.status(500).json({ error: 'failed to get attendance' });
  }
});

router.post('/check-in', async (req, res) => {
  try {
    const { phone, username, name } = req.body || {};
    if (!phone && !username) {
      return res.status(400).json({ error: 'phone or username required' });
    }

    const user = await ensureUser({ phone, username, name });
    const dateKey = getDateKey();
    const now = new Date();

    let attendance = await Attendance.findOne({ user: user._id, date: dateKey });
    if (!attendance) {
      attendance = await Attendance.create({
        user: user._id,
        date: dateKey,
        checkInAt: now,
      });
    } else if (!attendance.checkInAt) {
      attendance.checkInAt = now;
      attendance.checkOutAt = null;
      await attendance.save();
    } else if (attendance.checkOutAt) {
      // Reset the record so the user can start a new session for the same day.
      attendance.checkInAt = now;
      attendance.checkOutAt = null;
      await attendance.save();
    } else {
      return res.status(400).json({ error: 'already checked in for this date' });
    }

    return res.json(serializeAttendance(attendance, user));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to check in', error);
    if (error.status === 404) {
      return res.status(404).json({ error: 'user not found' });
    }
    return res.status(500).json({ error: 'failed to check in' });
  }
});

router.post('/check-out', async (req, res) => {
  try {
    const { phone, username } = req.body || {};
    if (!phone && !username) {
      return res.status(400).json({ error: 'phone or username required' });
    }

    const user = await ensureUser({ phone, username });
    const dateKey = getDateKey();
    const now = new Date();

    const attendance = await Attendance.findOne({ user: user._id, date: dateKey });

    if (!attendance || !attendance.checkInAt) {
      return res.status(400).json({ error: 'check-in required before check-out' });
    }

    if (attendance.checkOutAt) {
      return res.status(400).json({ error: 'already checked out for this date' });
    }

    attendance.checkOutAt = now;
    await attendance.save();

    return res.json(serializeAttendance(attendance, user));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to check out', error);
    if (error.status === 404) {
      return res.status(404).json({ error: 'user not found' });
    }
    return res.status(500).json({ error: 'failed to check out' });
  }
});

export default router;

