import { connectToDatabase } from './config/database.js';

export async function connectDB(uri) {
  return connectToDatabase(uri);
}

