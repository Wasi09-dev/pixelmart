import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI);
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
  }),
  plugins: [jwt()],
});