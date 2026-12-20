// PixelMart server entry point.
// Step 1 only: loads env, connects DB (if set), and serves a health check.

import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1']) 
import { MongoClient, ObjectId } from 'mongodb';
const app = express()
const port = process.env.PORT || 5000
app.use(express.json())
app.use(cors())
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
const client = new MongoClient(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.czr1hjo.mongodb.net/`);
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const connectedClient = await connectToMongoDB();
const db = connectedClient.db('pixelproducts');

app

app.get("/", (req, res) => {
  res.json({ message: "PixelMart server is running" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "PixelMart API is healthy" });
});

// Start the server

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
