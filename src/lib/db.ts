import mongoose from 'mongoose';
import { env } from './env';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServerUri?: string;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

async function connectWithFallback(): Promise<typeof mongoose> {
  const opts = {
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: env.NODE_ENV === 'development' ? 10000 : 10000,
  };

  try {
    return await mongoose.connect(cached.memoryServerUri || env.MONGODB_URI, opts);
  } catch (err) {
    if (env.NODE_ENV !== 'development' || env.MONGODB_URI.includes('mongodb+srv://')) {
      throw err;
    }

    console.warn(
      '[DB] Could not connect to MONGODB_URI in development. Starting in-memory MongoDB fallback...'
    );
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const memUri = mongod.getUri();
    cached.memoryServerUri = memUri;

    const conn = await mongoose.connect(memUri, { bufferCommands: false });
    const { ensureSeedData } = await import('./seedData');
    await ensureSeedData();
    console.info('[DB] In-memory MongoDB ready and seeded for development.');
    return conn;
  }
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (cached.conn && mongoose.connection.readyState === 0) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    cached.promise = connectWithFallback();
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
