require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/db/db');

connectDB().catch((error) => {
  console.error('Initial MongoDB connection failed:', error.message);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
