if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const mongoose = require("mongoose");

const LOCAL_URI = "mongodb://127.0.0.1:27017/wanderLust";
const CLOUD_URI = process.env.Db_URL || process.env.ATLASDB_URL;

async function migrate() {
  if (!CLOUD_URI) {
    console.error("❌ ERROR: Cloud database URL not found! Please set Db_URL in your .env file.");
    process.exit(1);
  }

  console.log("Connecting to Local MongoDB...");
  const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
  console.log("✅ Connected to Local MongoDB!");

  console.log("Connecting to Cloud MongoDB (Atlas)...");
  const cloudConn = await mongoose.createConnection(CLOUD_URI).asPromise();
  console.log("✅ Connected to Cloud MongoDB!");

  const collections = ["users", "reviews", "listings"];

  for (const colName of collections) {
    console.log(`\nMigrating collection: ${colName}...`);
    const localCollection = localConn.collection(colName);
    const cloudCollection = cloudConn.collection(colName);

    const docs = await localCollection.find({}).toArray();
    console.log(`Found ${docs.length} documents in local ${colName}.`);

    if (docs.length > 0) {
      await cloudCollection.deleteMany({});
      await cloudCollection.insertMany(docs);
      console.log(`✅ Successfully copied ${docs.length} documents to Cloud ${colName}!`);
    } else {
      console.log(`ℹ️ No documents to migrate for ${colName}.`);
    }
  }

  console.log("\n🎉 ALL LOCAL DATA HAS BEEN SUCCESSFULLY MIGRATED TO CLOUD DATABASE!");
  await localConn.close();
  await cloudConn.close();
  process.exit(0);
}

migrate().catch(err => {
  console.error("❌ Migration failed:", err);
  process.exit(1);
});