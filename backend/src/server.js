import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app.js';
import seedDemoData from './seedDemoData.js';

dotenv.config();

const PORT = Number(process.env.PORT || 5000);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/build_vihar';

try {
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected to:', MONGO_URI);
  await seedDemoData();
} catch (error) {
  console.warn('MongoDB connection failed. Continuing without database connection:', error.message);
}

app.listen(PORT, () => {
  console.log(`Build Vihar backend running on http://localhost:${PORT}`);
});
