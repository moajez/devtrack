require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`DevTrack API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start DevTrack server:', err.message);
    process.exit(1);
  }
};

startServer();
