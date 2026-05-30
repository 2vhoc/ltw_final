const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

let mongod = null;

async function dbConnect() {
  try {
    if (process.env.DB_URL) {
      // Use a shorter timeout so it doesn't hang forever
      await mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 3000 });
      console.log("Successfully connected to MongoDB at", process.env.DB_URL);
      return;
    }
  } catch (err) {
    console.log("Failed to connect to real MongoDB, falling back to MemoryServer...");
    await mongoose.disconnect(); // Clear broken connection state
  }

  // Create persistent directory for MongoMemoryServer
  const dbPath = path.join(__dirname, '../mongodb_data');
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  // Fallback to Memory Server if no DB_URL or connection failed
  mongod = await MongoMemoryServer.create({
    instance: {
      dbPath: dbPath,
      storageEngine: 'wiredTiger'
    }
  });
  const uri = mongod.getUri();

  await mongoose.connect(uri);
  console.log("Successfully connected to Persistent MongoMemoryServer at", uri);
}

module.exports = dbConnect;
