import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { connectToDatabase } from '../config/database.js';

async function createOrUpdateUser({ username, name, role, password, language }) {
  const passwordHash = User.hashPassword(password);
  const update = {
    username,
    name,
    role,
    language,
    passwordHash,
  };

  return User.findOneAndUpdate(
    { username },
    update,
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function seedTasks(farmerId, leaderId) {
  await Task.deleteMany({ assignedTo: farmerId });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await Task.insertMany([
    {
      title: 'Spray Neem Oil',
      translationKey: 'task.spray',
      description: 'Apply neem oil to control pests on plot A',
      status: 'completed',
      scheduledDate: today,
      startTime: '09:30 AM',
      durationMinutes: 30,
      block: '1',
      plot: 'A',
      materials: [
        'task.material.neemOil',
        'task.material.sprayBottle',
        'task.material.water',
        'task.material.gloves',
      ],
      instructions: [
        'task.instruction.mixNeem',
        'task.instruction.fillSpray',
        'task.instruction.sprayEvenly',
        'task.instruction.focusUnderside',
        'task.instruction.avoidSun',
      ],
      assignedTo: farmerId,
      createdBy: leaderId,
    },
    {
      title: 'Water Crops',
      translationKey: 'task.water',
      description: 'Irrigate block 3, plot B in the afternoon',
      status: 'pending',
      scheduledDate: today,
      startTime: '02:00 PM',
      durationMinutes: 45,
      block: '3',
      plot: 'B',
      materials: [
        'task.material.waterHose',
        'task.material.sprinkler',
        'task.material.waterTimer',
      ],
      instructions: [
        'task.instruction.checkMoisture',
        'task.instruction.waterBase',
        'task.instruction.waterTiming',
        'task.instruction.ensureDistribution',
        'task.instruction.monitorDrainage',
      ],
      assignedTo: farmerId,
      createdBy: leaderId,
    },
  ]);
}

async function seed() {
  try {
    await connectToDatabase(process.env.MONGODB_URI);

    const farmer = await createOrUpdateUser({
      username: 'rama',
      name: 'Rama Naik',
      role: 'farmer',
      password: 'farmer123',
      language: 'en',
    });

    const leader = await createOrUpdateUser({
      username: 'devi',
      name: 'Devi Sharma',
      role: 'podLeader',
      password: 'leader123',
      language: 'en',
    });

    await seedTasks(farmer._id, leader._id);

    // eslint-disable-next-line no-console
    console.log('Seed data created successfully');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to seed data', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();

