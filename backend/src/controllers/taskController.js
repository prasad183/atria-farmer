import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function buildTaskFilter(user, query) {
  const filter = {};

  if (user.role === 'farmer') {
    filter.assignedTo = user._id;
  } else if (query.assignedTo) {
    filter.assignedTo = query.assignedTo;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.date) {
    const day = new Date(query.date);
    const start = new Date(day.setHours(0, 0, 0, 0));
    const end = new Date(start);
    end.setDate(start.getDate() + 1);
    filter.scheduledDate = { $gte: start, $lt: end };
  }

  return filter;
}

function serializeTask(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    translationKey: task.translationKey,
    status: task.status,
    scheduledDate: task.scheduledDate,
    startTime: task.startTime,
    durationMinutes: task.durationMinutes,
    block: task.block,
    plot: task.plot,
    materials: task.materials,
    instructions: task.instructions,
    assignedTo: task.assignedTo,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export const listTasks = asyncHandler(async (req, res) => {
  const filter = buildTaskFilter(req.user, req.query);

  const tasks = await Task.find(filter)
    .sort({ scheduledDate: 1, startTime: 1 })
    .lean();

  res.json({
    tasks: tasks.map(serializeTask),
  });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).lean();

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  if (
    req.user.role === 'farmer' &&
    task.assignedTo?.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  res.json({ task: serializeTask(task) });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    title: req.body.title,
    description: req.body.description,
    translationKey: req.body.translationKey,
    status: req.body.status ?? 'pending',
    scheduledDate: req.body.scheduledDate,
    startTime: req.body.startTime,
    durationMinutes: req.body.durationMinutes,
    block: req.body.block,
    plot: req.body.plot,
    materials: req.body.materials,
    instructions: req.body.instructions,
    assignedTo: req.body.assignedTo,
    createdBy: req.user._id,
  });

  res.status(201).json({
    task: serializeTask(task),
  });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  const isOwner = task.assignedTo?.toString() === req.user._id.toString();

  if (req.user.role === 'farmer' && !isOwner) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  task.status = status;
  await task.save();

  res.json({
    task: serializeTask(task),
  });
});

