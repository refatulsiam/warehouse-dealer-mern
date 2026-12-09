require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { connectDB } = require('./utils/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((e) => {
    console.error('MongoDB connection failed:', e.message);
    console.log('Check MONGODB_URI in .env - see README.md');
    process.exit(1);
  });
