const { MongoClient } = require("mongodb");

const MONGO_URL = "mongodb://mongo:27017";
const client = new MongoClient(MONGO_URL);

async function runAnalytics() {
  const db = client.db("observability");

  const raw = db.collection("raw_events");
  const metrics = db.collection("metrics");
  const alerts = db.collection("alerts");

  const WINDOW_MS = 60 * 1000;
  const since = new Date();
  since.setTime(since.getTime() - WINDOW_MS);

  const pipeline = [
    {
      $addFields: {
        timeObj: {
          $dateFromString: {
            dateString: "$time"
          },
        },
      },
    },
    {
      $match: { timeObj: { $gte: since } },
    },
    {
      $group: {
        _id: "$request_uri",
        count: { $sum: 1 },
        errors: {
          $sum: {
            $cond: [{ $gte: ["$status", 400] }, 1, 0],
          },
        },
        avgLatency: { $avg: "$request_time" },
      },
    },
  ];

  const results = await raw.aggregate(pipeline).toArray();

  for (const r of results) {
    await metrics.updateOne(
      { endpoint: r._id },
      {
        $set: {
          endpoint: r._id,
          count: r.count,
          errors: r.errors,
          avgLatency: r.avgLatency,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    const previousAlert = await alerts.findOne(
      { endpoint: r._id },
      { sort: { createdAt: -1 } }
    );

    const shouldAlert =
      (r.count > 20 || r.errors > 5) &&
      (!previousAlert ||
        r.count > previousAlert.count ||
        r.errors > previousAlert.errors);

    if (shouldAlert) {
      await alerts.insertOne({
        endpoint: r._id,
        count: r.count,
        errors: r.errors,
        createdAt: new Date(),
      });
    }
  }

  console.log("Analytics run complete at", new Date().toISOString());
}

async function start() {
  await client.connect();
  console.log("Analytics connected to MongoDB");
  setInterval(runAnalytics, 5000);
}

start();
