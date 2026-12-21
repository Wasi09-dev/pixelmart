// Server-only MongoDB helper for product lookups (checkout + success pages).
// Reuses the same BETTER_AUTH_DB_URI connection string as auth (pixeldb).
import "server-only";
import { MongoClient, ObjectId } from "mongodb";

let clientPromise;

function getProductsCollection() {
  if (!clientPromise) {
    const client = new MongoClient(process.env.BETTER_AUTH_DB_URI);
    clientPromise = client.connect();
  }
  return clientPromise.then((client) => client.db("pixeldb").collection("pixelproducts"));
}

// _id may be stored as ObjectId or as a plain string - try both.
export async function findProductById(id) {
  if (!/^[0-9a-fA-F]{24}$/.test(String(id || ""))) return null;
  const collection = await getProductsCollection();
  return collection.findOne({ _id: { $in: [new ObjectId(id), String(id)] }, status: "Approved" });
}

// Effective selling price in cents (discounted price when present), for Stripe.
export function getPriceInCents(product) {
  const price = product.discountPrice > 0 ? product.discountPrice : product.regularPrice;
  return Math.round(Number(price || 0) * 100);
}
