if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
}

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const dbUrl =
  process.env.Db_URL ||
  process.env.DB_URL ||
  process.env.ATLASDB_URL ||
  "mongodb://127.0.0.1:27017/wanderLust";

main()
  .then(async () => {
    console.log("connected to DB");
    await initDB();
    await mongoose.connection.close();
  })
  .catch((err) => {
    console.log(err);
    process.exit(1);
  });

async function main() {
  await mongoose.connect(dbUrl);
}

const initDB = async () => {
  await Listing.deleteMany({});
  const listingsWithDefaults = initData.data.map((obj) => ({
    ...obj,
    owner: obj.owner || "6b0598c219d1137b08de93d5",
    geometry: obj.geometry || {
      type: "Point",
      coordinates: [71.1847, 30.0744],
    },
  }));
  await Listing.insertMany(listingsWithDefaults);
  console.log(`data was initialized (${listingsWithDefaults.length} listings)`);
};
