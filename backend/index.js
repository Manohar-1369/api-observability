const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());

const client = new MongoClient("mongodb://mongo:27017");

let db;
client.connect().then(() => {
  db = client.db("observability");
  console.log("Backend connected to MongoDB");
});

app.get("/", (req, res) => res.json({ status: "ok" }));

app.get("/login", (req, res) => res.json({ status: "login success" }));

app.get("/admin", (req, res) => res.status(403).json({ error: "forbidden" }));

app.get("/metrics", async (req, res) => {
  const data = await db.collection("metrics").find().toArray();
  res.json(data);
});

app.get("/alerts", async (req, res) => {
  const data = await db.collection("alerts").find().toArray();
  res.json(data);
});

app.listen(3000, () => console.log("Backend running on 3000"));
