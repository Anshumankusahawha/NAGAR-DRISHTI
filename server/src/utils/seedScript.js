import { connectDatabase } from '../config/db.js';
import { resetDemoStore } from '../services/store/dataStore.js';

async function runSeed() {
  try {
    const dbState = await connectDatabase();
    const result = await resetDemoStore();
    console.log('NAGAR DRISHTI seed complete:', {
      mode: dbState.mode,
      ...result.counts,
    });
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

runSeed();
