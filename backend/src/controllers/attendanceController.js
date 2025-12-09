import Attendance from '../models/Attendance.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function getDateKey(date = new Date()) {
  return new Date(date).toISOString().slice(0, 10);
}

function serializeAttendance(attendance) {
  if (!attendance) return null;
  return {
    id: attendance.id,
    user: attendance.user,
    date: attendance.date,
    checkInAt: attendance.checkInAt,
    checkOutAt: attendance.checkOutAt,
    createdAt: attendance.createdAt,
    updatedAt: attendance.updatedAt,
  };
}

export const getAttendanceForDate = asyncHandler(async (req, res) => {
  const dateKey = req.query.date ? getDateKey(req.query.date) : getDateKey();
  let userId = req.user._id;

  if (req.user.role !== 'farmer' && req.query.userId) {
    userId = req.query.userId;
  }

  const attendance = await Attendance.findOne({
    user: userId,
    date: dateKey,
  }).lean();

  res.json({ attendance: serializeAttendance(attendance) });
});

export const checkIn = asyncHandler(async (req, res) => {
  const timestamp = req.body.timestamp ? new Date(req.body.timestamp) : new Date();

  if (Number.isNaN(timestamp.valueOf())) {
    return res.status(400).json({ message: 'Invalid timestamp' });
  }

  const dateKey = getDateKey(timestamp);

  const attendance = await Attendance.findOne({
    user: req.user._id,
    date: dateKey,
  });

  if (attendance?.checkInAt) {
    return res.status(400).json({ message: 'Already checked in for this date' });
  }

  const updated = await Attendance.findOneAndUpdate(
    { user: req.user._id, date: dateKey },
    {
      user: req.user._id,
      date: dateKey,
      checkInAt: timestamp,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  res.json({ attendance: serializeAttendance(updated) });
});

export const checkOut = asyncHandler(async (req, res) => {
  const timestamp = req.body.timestamp ? new Date(req.body.timestamp) : new Date();

  if (Number.isNaN(timestamp.valueOf())) {
    return res.status(400).json({ message: 'Invalid timestamp' });
  }

  const dateKey = getDateKey(timestamp);

  const attendance = await Attendance.findOne({
    user: req.user._id,
    date: dateKey,
  });

  if (!attendance?.checkInAt) {
    return res.status(400).json({ message: 'Cannot check out before checking in' });
  }

  if (attendance.checkOutAt) {
    return res.status(400).json({ message: 'Already checked out for this date' });
  }

  attendance.checkOutAt = timestamp;
  await attendance.save();

  res.json({ attendance: serializeAttendance(attendance) });
});

