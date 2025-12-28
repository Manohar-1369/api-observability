const fs = require("fs");
const readline = require("readline");
const { MongoClient } = require("mongodb");

const MONGO_URL = "mongodb://mongo:27017";
const client = new MongoClient(MONGO_URL);

async function main() {
  await client.connect();
  const db = client.db("observability");
  const collection = db.collection("raw_events");

  let position = 0;

  setInterval(() => {
    const stream = fs.createReadStream("/logs/access.log", { start: position });
    const rl = readline.createInterface({ input: stream });

    rl.on("line", async (line) => {
      try {
        const event = JSON.parse(line);
        await collection.insertOne(event);
        console.log("Stored:", event.request_uri);
      } catch (e) {}
    });

    stream.on("end", () => {
      position = fs.statSync("/logs/access.log").size;
    });
  }, 2000);
}

main();
