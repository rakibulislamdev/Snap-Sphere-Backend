const { MongoClient } = require("mongodb");
require("dotenv").config();

const uri = process.env.DATABASE_URL;
const client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

let _db;

async function connectToDb() {
  try {
    await client.connect();
    _db = client.db(); // Database name automatically extracted from URI
    console.log("MongoDB connection successful");
    return _db;
  } catch (err) {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  }
}

function getDb() {
  if (!_db) {
    throw new Error("MongoDB connection not established!");
  }
  return _db;
}

process.on("SIGINT", async () => {
  try {
    await client.close();
    console.log("MongoDB connection closed");
    process.exit(0);
  } catch (err) {
    console.error("Failed to close MongoDB connection:", err);
    process.exit(1);
  }
});

module.exports = { connectToDb, getDb };
