import mongoose from 'mongoose';
import env from './env.js';

let dbState = {
  mode: 'uninitialized', // 'mongodb' | 'demo' | 'error'
  connected: false,
  error: null,
};

export function getDbState() {
  return { ...dbState };
}

export async function connectDatabase() {
  if (env.demoMode && !env.mongodbUri) {
    dbState = {
      mode: 'demo',
      connected: true,
      error: null,
    };
    return dbState;
  }

  if (!env.mongodbUri) {
    if (env.demoMode) {
      dbState = { mode: 'demo', connected: true, error: null };
      return dbState;
    }
    const msg =
      'MONGODB_URI is not configured and DEMO_MODE is not enabled. Set MONGODB_URI or set DEMO_MODE=true.';
    dbState = { mode: 'error', connected: false, error: msg };
    throw new Error(msg);
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    dbState = {
      mode: 'mongodb',
      connected: true,
      error: null,
    };
    return dbState;
  } catch (err) {
    const message = `MongoDB connection failed: ${err.message}`;
    if (env.demoMode) {
      // Only fall back to demo mode when explicitly enabled via DEMO_MODE=true
      dbState = {
        mode: 'demo',
        connected: true,
        error: message,
      };
      return dbState;
    }
    dbState = {
      mode: 'error',
      connected: false,
      error: message,
    };
    throw new Error(message);
  }
}

export function setDemoModeState() {
  dbState = {
    mode: 'demo',
    connected: true,
    error: null,
  };
}
