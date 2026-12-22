import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

// Serverless-friendly connection: create the client once, cache it globally
// (survives warm function reuse), and connect lazily a single time.
const globalForMongo = globalThis;
if (!globalForMongo._pixelmartMongoClientPromise) {
  const mongoClient = new MongoClient(process.env.BETTER_AUTH_DB_URI);
  globalForMongo._pixelmartMongoClientPromise = mongoClient.connect().then(() => mongoClient);
  globalForMongo._pixelmartMongoClientPromise.catch(() => {
    globalForMongo._pixelmartMongoClientPromise = undefined; // allow retry on next request
  });
  globalForMongo._pixelmartMongoClient = mongoClient;
}
const client = globalForMongo._pixelmartMongoClient;
const db = client.db('pixeldb');

export const auth = betterAuth({
    user: {
    additionalFields: {
      role: {
        type: ["buyer", "seller", "admin"],
        input: false,
        defaultValue: "buyer",
      },
      banned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
    emailAndPassword: {
    enabled: true,
  },
    socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID , 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET , 
        }, 
    },
  database: mongodbAdapter(db, {
    client,
    transaction: false,
  }),
  plugins: [jwt()],
});