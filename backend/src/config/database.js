import mongoose from 'mongoose';

let isConnected = false;

export async function connectToDatabase(
  uri,
  {
    maxAttempts = 5,
    baseDelayMs = 2000,
    mongooseOptions = {},
  } = {}
) {
  if (isConnected) {
    return mongoose.connection;
  }

  if (!uri) {
    throw new Error('Missing MongoDB connection string');
  }

  mongoose.set('strictQuery', true);

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await mongoose.connect(uri, {
        autoIndex: true,
        ...mongooseOptions,
      });

      isConnected = true;
      // eslint-disable-next-line no-console
      console.log('✅ MongoDB connected');
      return mongoose.connection;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`❌ MongoDB connection failed (try ${attempt}):`, error.message);

      if (attempt === maxAttempts) {
        throw error;
      }

      const delay = baseDelayMs * attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  return mongoose.connection;
}

export async function disconnectFromDatabase() {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
}

