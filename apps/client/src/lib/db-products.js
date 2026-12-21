// Server-only MongoDB helper for product lookups (checkout + success pages).
// Reuses the same BETTER_AUTH_DB_URI connection string as auth (pixeldb).
import "server-only";
import { MongoClient, ObjectId } from "mongodb";

let clientPromise;

function getDb() {
  if (!clientPromise) {
    const client = new MongoClient(process.env.BETTER_AUTH_DB_URI);
    clientPromise = client.connect();
  }
  return clientPromise.then((client) => client.db("pixeldb"));
}

function getProductsCollection() {
  return getDb().then((db) => db.collection("pixelproducts"));
}

// _id may be stored as ObjectId or as a plain string - try both.
export async function findProductById(id) {
  if (!/^[0-9a-fA-F]{24}$/.test(String(id || ""))) return null;
  const collection = await getProductsCollection();
  return collection.findOne({ _id: { $in: [new ObjectId(id), String(id)] }, status: "Approved" });
}

// Records a paid purchase (called from the success page after Stripe verification).
// Safe to call repeatedly: the unique stripeSessionId index makes refreshes no-ops.
export async function recordPurchase({ stripeSession, product }) {
  if (stripeSession.payment_status !== "paid") return null;

  const db = await getDb();
  const doc = {
    userId: stripeSession.metadata?.userId || "",
    userEmail: stripeSession.metadata?.userEmail || stripeSession.customer_email || "",
    productId: String(product._id),
    productName: product.productName || "",
    sellerId: product.sellerId || "",
    sellerName: product.sellerName || "",
    amountCents: stripeSession.amount_total || 0,
    currency: stripeSession.currency || "usd",
    stripeSessionId: stripeSession.id,
    paymentIntentId: typeof stripeSession.payment_intent === "string" ? stripeSession.payment_intent : stripeSession.payment_intent?.id || "",
    status: "paid",
    createdAt: new Date().toISOString(),
  };

  try {
    await db.collection("purchases").insertOne(doc);
    // Keep the product's public sales counter in sync (new purchases only)
    await db.collection("pixelproducts").updateOne({ _id: product._id }, { $inc: { totalSales: 1 } });
    return doc;
  } catch (err) {
    if (err.code === 11000) return null; // already recorded on an earlier load
    throw err;
  }
}

// Effective selling price in cents (discounted price when present), for Stripe.
// A discount above the regular price is treated as invalid and ignored.
export function getPriceInCents(product) {
  const regular = Number(product.regularPrice) || 0;
  const discount = Number(product.discountPrice) || 0;
  const price = discount > 0 && discount < regular ? discount : regular;
  return Math.round(price * 100);
}
