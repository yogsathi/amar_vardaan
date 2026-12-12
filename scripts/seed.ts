import mongoose from 'mongoose';
import { ensureSeedData } from '../src/lib/seedData';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/amar_vardan_magazine';

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  await ensureSeedData();
  await mongoose.disconnect();
  console.log('Seed completed successfully.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
