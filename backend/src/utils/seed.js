require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { DEMO_EMAIL, DEMO_PASSWORD, seedDemoWorkspace } = require('./seedDemoUser');

const runSeed = async () => {
  await connectDB();
  const result = await seedDemoWorkspace({ resetExisting: true });
  console.log('Seeded DevTrack demo data:');
  console.log(`  Email: ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log(`  Projects: ${result.projectsCount}, Tasks: ${result.tasksCount}, Comments: 2`);
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
