import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedDatabase } from './seed/seedData.js';

dotenv.config();

const app = createApp();
const PORT = process.env.PORT || 5000;

async function startLocalServer() {
  try {
    await connectDB();
    await seedDatabase({ force: false });
    app.listen(PORT, () => {
      console.log(`[Server] CartAura API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Server] Startup error:', err);
    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  startLocalServer();
}

export default app;
