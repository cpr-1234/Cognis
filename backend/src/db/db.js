const mongoose = require('mongoose');

const globalForMongoose = globalThis;

if (!globalForMongoose.__cognisMongooseCache) {
  globalForMongoose.__cognisMongooseCache = { conn: null, promise: null };
}

const cache = globalForMongoose.__cognisMongooseCache;

const connectDB = async () => {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI || process.env.MONGO_DB;
  if (!uri) {
    throw new Error('MongoDB connection URI is missing (set MONGODB_URI or MONGO_DB).');
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((mongooseInstance) => {
        console.log('Connected to MongoDB successfully');
        return mongooseInstance;
      })
      .catch((error) => {
        cache.promise = null;
        cache.conn = null;
        console.error('Error in MongoDB connection:', error.message);
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
};

module.exports = connectDB;