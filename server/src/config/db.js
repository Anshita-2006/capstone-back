import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI.
 * In development/test, if USE_IN_MEMORY_DB=true (or in-memory fallback is requested
 * when no local MongoDB daemon is running), starts an isolated mongodb-memory-server.
 */
export async function connectDB() {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI;

  if (useMemory || !uri) {
    if (process.env.NODE_ENV === 'production' && !uri) {
      throw new Error('MONGO_URI environment variable is required in production.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Using MongoMemoryServer for local/demo MongoDB instance');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function isUsingInMemoryDB() {
  return Boolean(memoryServer);
}
