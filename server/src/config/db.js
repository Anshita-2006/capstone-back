import mongoose from 'mongoose';

let memoryServer = null;
let connectionPromise = null;

/**
 * Connects to MongoDB using MONGO_URI with connection reuse for serverless functions.
 * In development/test, if USE_IN_MEMORY_DB=true (or MONGO_URI is omitted outside production),
 * starts an isolated mongodb-memory-server.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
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
  })();

  try {
    return await connectionPromise;
  } catch (err) {
    connectionPromise = null;
    throw err;
  }
}

export async function disconnectDB() {
  connectionPromise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function isUsingInMemoryDB() {
  return Boolean(memoryServer);
}
