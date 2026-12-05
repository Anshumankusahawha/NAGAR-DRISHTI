import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './services/store/dataStore.js';
import { createApp } from './app.js';

async function startServer() {
  try {
    const dbState = await connectDatabase();
    await seedDatabaseIfEmpty();

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`NAGAR DRISHTI API running on http://localhost:${env.port}`);
      console.log(`Storage mode: ${dbState.mode.toUpperCase()}`);
      console.log(
        `AI provider: ${env.aiApiKey && env.aiProvider !== 'mock' ? env.aiProvider : 'mock (Demo AI)'}`
      );
    });
  } catch (err) {
    console.error('Failed to start NAGAR DRISHTI server:', err.message);
    process.exit(1);
  }
}

startServer();
