// PixelMart server entry point.
// Step 1 only: loads env, connects DB (if set), and serves a health check.

import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1']) 
import { MongoClient, ObjectId } from 'mongodb';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import Stripe from 'stripe';
const app = express()
const port = process.env.PORT || 5000
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Stripe webhook MUST be registered before express.json() (needs the raw body
// to verify Stripe's signature). Handler is defined further below.
app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), handleStripeWebhook);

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
const db = connectedClient.db('pixeldb');
const products = db.collection('pixelproducts')
const wishlist = db.collection('wishlist');
// One wishlist entry per (user, product) - duplicates are rejected by MongoDB
await wishlist.createIndex({ userEmail: 1, productId: 1 }, { unique: true });
const sellerApplications = db.collection('sellerApplications');
// One application document per user (a rejected user re-applies by updating it)
await sellerApplications.createIndex({ userId: 1 }, { unique: true });
const purchases = db.collection('purchases');
// One purchase record per Stripe Checkout Session (success page may reload)
await purchases.createIndex({ stripeSessionId: 1 }, { unique: true });
const reviews = db.collection('reviews');
// One review per buyer per product
await reviews.createIndex({ userEmail: 1, productId: 1 }, { unique: true });



app.get("/", (req, res) => {
  res.json({ message: "PixelMart server is running" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "PixelMart API is healthy" });
});

// --- Products API (Explore page: search / filter / sort / pagination, all server-side) ---

// Helpful lists for the filter sidebar: real categories + file types from the DB
app.get("/api/products/meta", async (req, res) => {
  try {
    const [categories, fileTypes] = await Promise.all([
      products.distinct("category", { status: "Approved" }),
      products.distinct("fileType", { status: "Approved" }),
    ]);
    res.json({ categories, fileTypes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load filter options" });
  }
});

// GET /api/products?q=&category=&fileType=&min=&max=&rating=&sort=&page=&limit=&featured=1
app.get("/api/products", async (req, res) => {
  try {
    const { q = "", category = "", fileType = "", min = "", max = "", rating = "", sort = "popular", featured = "" } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 6));

    // ?mine=1 (seller's own list) shows all statuses; public list shows Approved only
    const match = req.query.mine ? {} : { status: "Approved" };
    if (req.query.sellerId) match.sellerId = req.query.sellerId;

    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      match.$or = [
        { productName: regex },
        { sellerName: regex },
        { category: regex },
        { tags: regex },
      ];
    }
    if (category) match.category = { $in: category.split(",").map((c) => c.trim()).filter(Boolean) };
    if (fileType) match.fileType = { $in: fileType.split(",").map((f) => f.trim()).filter(Boolean) };
    if (rating) match.averageRating = { $gte: Number(rating) };

    // Price filters use the effective price (discounted price when there is one)
    const pipeline = [
      { $match: match },
      { $addFields: { effectivePrice: { $cond: [{ $gt: ["$discountPrice", 0] }, "$discountPrice", "$regularPrice"] } } },
    ];

    const priceMatch = {};
    if (min !== "") priceMatch.$gte = Number(min);
    if (max !== "") priceMatch.$lte = Number(max);
    if (Object.keys(priceMatch).length) pipeline.push({ $match: { effectivePrice: priceMatch } });

    let sortStage;
    if (featured) {
      sortStage = { averageRating: -1, totalSales: -1 };
    } else if (sort === "low") {
      sortStage = { effectivePrice: 1 };
    } else if (sort === "high") {
      sortStage = { effectivePrice: -1 };
    } else if (sort === "recent") {
      sortStage = { createdAt: -1 };
    } else {
      sortStage = { totalSales: -1 }; // popular (default)
    }
    pipeline.push({ $sort: sortStage });

    const pageLimit = featured ? 6 : limit;
    pipeline.push({
      $facet: {
        data: [{ $skip: (page - 1) * pageLimit }, { $limit: pageLimit }],
        totalCount: [{ $count: "count" }],
      },
    });

    const [result] = await products.aggregate(pipeline).toArray();
    const total = result.totalCount[0]?.count || 0;

    res.json({
      products: result.data,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / pageLimit)),
      limit: pageLimit,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load products" });
  }
});

// --- Write APIs (seller only). JWT is issued by Better Auth in Next.js (/api/auth/token)
// and verified here against its public JWKS. ---
const authBaseURL = process.env.CLIENT_URL || "http://localhost:3000";
const JWKS = createRemoteJWKSet(new URL("/api/auth/jwks", authBaseURL));

async function verifyJwtUser(req, res) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    res.status(401).json({ message: "Login required" });
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, JWKS);
    return { id: payload.sub, role: payload.role, name: payload.name || "", email: payload.email || "", banned: payload.banned === true };
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
    return null;
  }
}

async function requireSeller(req, res, next) {
  const user = await verifyJwtUser(req, res);
  if (!user) return;
  if (user.banned) return res.status(403).json({ message: "Your account has been banned" });
  if (user.role !== "seller" && user.role !== "admin") {
    return res.status(403).json({ message: "Only sellers can do this" });
  }
  req.user = user;
  next();
}

// Any logged-in, non-banned user (used for wishlist routes)
async function requireUser(req, res, next) {
  const user = await verifyJwtUser(req, res);
  if (!user) return;
  if (user.banned) return res.status(403).json({ message: "Your account has been banned" });
  req.user = user;
  next();
}

async function requireAdmin(req, res, next) {
  const user = await verifyJwtUser(req, res);
  if (!user) return;
  if (user.banned) return res.status(403).json({ message: "Your account has been banned" });
  if (user.role !== "admin") {
    return res.status(403).json({ message: "Only admins can do this" });
  }
  req.user = user;
  next();
}

function cleanProductData(body) {
  const toList = (value) => Array.isArray(value) ? value.map(String).map((s) => s.trim()).filter(Boolean) : String(value || "").split(",").map((s) => s.trim()).filter(Boolean);
  return {
    productName: String(body.productName || "").trim(),
    category: String(body.category || "").trim(),
    shortDescription: String(body.shortDescription || "").trim(),
    fullDescription: String(body.fullDescription || "").trim(),
    thumbnail: String(body.thumbnail || "").trim(),
    previewImages: toList(body.previewImages),
    regularPrice: Number(body.regularPrice) || 0,
    discountPrice: Number(body.discountPrice) || 0,
    tags: toList(body.tags),
    fileType: String(body.fileType || "").trim(),
    fileSize: String(body.fileSize || "").trim(),
  };
}

// Returns an error message string, or null when the product data is valid
function validateProductData(data) {
  if (!data.productName || !data.category || !(data.regularPrice > 0)) {
    return "Product name, category and a valid regular price are required";
  }
  if (data.discountPrice < 0 || (data.discountPrice > 0 && data.discountPrice >= data.regularPrice)) {
    return "Discount price must be 0 or less than the regular price";
  }
  if (data.thumbnail) {
    try {
      const parsed = new URL(data.thumbnail);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("bad protocol");
    } catch {
      return "Thumbnail must be a valid image URL starting with http:// or https:// (or leave it empty)";
    }
  }
  return null;
}

async function findProductById(id) {
  // _id may be stored as ObjectId or as a plain string
  const idQuery = ObjectId.isValid(id) && id.length === 24 ? { $in: [new ObjectId(id), id] } : id;
  return products.findOne({ _id: idQuery });
}

function canEdit(product, user) {
  return user.role === "admin" || String(product.sellerId) === String(user.id);
}

// POST /api/products  (seller creates, product goes live immediately)
app.post("/api/products", requireSeller, async (req, res) => {
  try {
    const data = cleanProductData(req.body);
    const validationError = validateProductData(data);
    if (validationError) return res.status(400).json({ message: validationError });
    const doc = {
      ...data,
      fileStorageKey: "",
      sellerId: req.user.id,
      sellerName: req.user.name,
      averageRating: 0,
      totalReviews: 0,
      totalSales: 0,
      status: "Approved",
      createdAt: new Date().toISOString(),
    };
    const result = await products.insertOne(doc);
    res.status(201).json({ ...doc, _id: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create product" });
  }
});

// PUT /api/products/:id  (seller edits own product, admin edits any)
app.put("/api/products/:id", requireSeller, async (req, res) => {
  try {
    const existing = await findProductById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Product not found" });
    if (!canEdit(existing, req.user)) return res.status(403).json({ message: "You can only edit your own products" });

    const data = cleanProductData(req.body);
    const validationError = validateProductData(data);
    if (validationError) return res.status(400).json({ message: validationError });
    const updated = await products.findOneAndUpdate(
      { _id: existing._id },
      { $set: data },
      { returnDocument: "after" }
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update product" });
  }
});

// DELETE /api/products/:id  (seller deletes own product, admin deletes any)
app.delete("/api/products/:id", requireSeller, async (req, res) => {
  try {
    const existing = await findProductById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Product not found" });
    if (!canEdit(existing, req.user)) return res.status(403).json({ message: "You can only delete your own products" });

    await products.deleteOne({ _id: existing._id });
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete product" });
  }
});

// --- Admin: user management (admin JWT only) ---
const usersCollection = db.collection("user");
const sessionsCollection = db.collection("session");

function publicUser(user) {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name || "",
    email: user.email || "",
    image: user.image || "",
    role: ["buyer", "seller", "admin"].includes(user.role) ? user.role : "buyer",
    banned: user.banned === true,
    emailVerified: user.emailVerified === true,
    createdAt: user.createdAt || null,
  };
}

// GET /api/admin/users
app.get("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const users = await usersCollection.find({}).sort({ createdAt: -1 }).toArray();
    res.json({ users: users.map(publicUser), total: users.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load users" });
  }
});

async function findUserById(id) {
  const idQuery = ObjectId.isValid(id) && id.length === 24 ? { $in: [new ObjectId(id), id] } : id;
  return usersCollection.findOne({ _id: idQuery });
}

// PATCH /api/admin/users/:id/role  { role: "buyer" | "seller" | "admin" }
app.patch("/api/admin/users/:id/role", requireAdmin, async (req, res) => {
  try {
    const role = String(req.body.role || "");
    if (!["buyer", "seller", "admin"].includes(role)) {
      return res.status(400).json({ message: "Role must be buyer, seller or admin" });
    }
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }
    const existing = await findUserById(req.params.id);
    if (!existing) return res.status(404).json({ message: "User not found" });

    await usersCollection.updateOne({ _id: existing._id }, { $set: { role } });
    res.json(publicUser({ ...existing, role }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to change role" });
  }
});

// PATCH /api/admin/users/:id/ban  { banned: true | false }
app.patch("/api/admin/users/:id/ban", requireAdmin, async (req, res) => {
  try {
    const banned = req.body.banned === true;
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot ban yourself" });
    }
    const existing = await findUserById(req.params.id);
    if (!existing) return res.status(404).json({ message: "User not found" });

    await usersCollection.updateOne({ _id: existing._id }, { $set: { banned } });
    if (banned) {
      // Ban also kills all existing login sessions for that user
      await sessionsCollection.deleteMany({ userId: existing._id });
    }
    res.json(publicUser({ ...existing, banned }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update ban status" });
  }
});

// GET /api/admin/overview (admin dashboard stats: users, sellers, pending approvals, revenue)
app.get("/api/admin/overview", requireAdmin, async (req, res) => {
  try {
    const [allUsers, pendingCount, allPurchases, recentPending] = await Promise.all([
      usersCollection.find({}).project({ role: 1 }).toArray(),
      sellerApplications.countDocuments({ status: "pending" }),
      purchases.find({}).project({ amountCents: 1, createdAt: 1 }).toArray(),
      sellerApplications.find({ status: "pending" }).sort({ createdAt: -1 }).limit(5).toArray(),
    ]);

    const roleCounts = { buyer: 0, seller: 0, admin: 0 };
    for (const u of allUsers) {
      const role = ["buyer", "seller", "admin"].includes(u.role) ? u.role : "buyer";
      roleCounts[role] += 1;
    }

    const grossCents = allPurchases.reduce((s, p) => s + (p.amountCents || 0), 0);

    // Last 6 months of gross revenue for the chart
    const now = new Date();
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthly.push({ label: d.toLocaleString("en", { month: "short" }), year: d.getFullYear(), month: d.getMonth(), grossCents: 0 });
    }
    for (const p of allPurchases) {
      const d = new Date(p.createdAt);
      const bucket = monthly.find((m) => m.year === d.getFullYear() && m.month === d.getMonth());
      if (bucket) bucket.grossCents += p.amountCents || 0;
    }

    const pendingApplications = await Promise.all(
      recentPending.map(async (application) => {
        const applicant = await findUserById(application.userId);
        return { ...application, applicantName: applicant?.name || "", applicantRole: applicant?.role || "buyer" };
      })
    );

    res.json({
      totalUsers: allUsers.length,
      sellers: roleCounts.seller,
      buyers: roleCounts.buyer,
      admins: roleCounts.admin,
      pendingApprovals: pendingCount,
      grossCents,
      totalPurchases: allPurchases.length,
      monthly,
      pendingApplications,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load admin overview" });
  }
});

// GET /api/admin/products (admin sees every product, any status)
app.get("/api/admin/products", requireAdmin, async (req, res) => {
  try {
    const all = await products.find({}).sort({ createdAt: -1 }).toArray();
    res.json({ products: all, total: all.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load products" });
  }
});

// --- Seller applications (buyer applies -> admin approves/rejects -> role becomes seller) ---

// POST /api/seller-applications { email, phone } (logged-in user, email must match token)
app.post("/api/seller-applications", requireUser, async (req, res) => {
  try {
    const email = String(req.body.email || "").trim();
    const phone = String(req.body.phone || "").trim();
    if (email !== req.user.email) return res.status(403).json({ message: "Email must match your account email" });
    if (phone.replace(/\D/g, "").length < 6) return res.status(400).json({ message: "Please enter a valid phone number" });

    const existing = await sellerApplications.findOne({ userId: req.user.id });
    if (existing?.status === "approved") return res.status(409).json({ message: "You are already a seller" });
    if (existing?.status === "pending") return res.status(409).json({ message: "Application already under review" });

    if (existing) {
      // Re-applying after a rejection: reset the same document to pending
      const updated = await sellerApplications.findOneAndUpdate(
        { _id: existing._id },
        { $set: { phone, status: "pending", reviewedAt: null, reviewedBy: null, createdAt: new Date().toISOString() } },
        { returnDocument: "after" }
      );
      return res.json(updated);
    }

    const doc = { userId: req.user.id, email, phone, status: "pending", reviewedAt: null, reviewedBy: null, createdAt: new Date().toISOString() };
    const result = await sellerApplications.insertOne(doc);
    res.status(201).json({ ...doc, _id: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to submit application" });
  }
});

// GET /api/seller-applications/me (own application status)
app.get("/api/seller-applications/me", requireUser, async (req, res) => {
  try {
    const application = await sellerApplications.findOne({ userId: req.user.id });
    res.json({ application });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load application" });
  }
});

// GET /api/admin/seller-applications (admin list, with applicant role)
app.get("/api/admin/seller-applications", requireAdmin, async (req, res) => {
  try {
    const applications = await sellerApplications.find({}).sort({ createdAt: -1 }).toArray();
    const enriched = await Promise.all(
      applications.map(async (appDoc) => {
        const applicant = await findUserById(appDoc.userId);
        return {
          ...appDoc,
          applicantName: applicant?.name || "",
          applicantImage: applicant?.image || "",
          applicantRole: applicant?.role || "buyer",
        };
      })
    );
    res.json({ applications: enriched, total: enriched.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load seller applications" });
  }
});

// PATCH /api/admin/seller-applications/:id/status { status: "approved" | "rejected" }
app.patch("/api/admin/seller-applications/:id/status", requireAdmin, async (req, res) => {
  try {
    const status = String(req.body.status || "");
    if (status !== "approved" && status !== "rejected") {
      return res.status(400).json({ message: "Status must be approved or rejected" });
    }
    const id = req.params.id;
    const idQuery = ObjectId.isValid(id) && id.length === 24 ? { $in: [new ObjectId(id), id] } : id;
    const existing = await sellerApplications.findOne({ _id: idQuery });
    if (!existing) return res.status(404).json({ message: "Application not found" });
    if (existing.status !== "pending") return res.status(409).json({ message: "Application already reviewed" });

    const updated = await sellerApplications.findOneAndUpdate(
      { _id: existing._id },
      { $set: { status, reviewedAt: new Date().toISOString(), reviewedBy: req.user.id } },
      { returnDocument: "after" }
    );

    let applicantRole = "buyer";
    if (status === "approved") {
      // Approval promotes the applicant's account to seller right away
      const applicantIdQuery = ObjectId.isValid(existing.userId) && existing.userId.length === 24 ? { $in: [new ObjectId(existing.userId), existing.userId] } : existing.userId;
      await usersCollection.updateOne({ _id: applicantIdQuery }, { $set: { role: "seller" } });
      applicantRole = "seller";
    }

    res.json({ ...updated, applicantRole });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update application" });
  }
});

// GET /api/products/:id
app.get("/api/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await products.findOne({ _id: { $in: [new ObjectId(id), id] }, status: "Approved" });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load product" });
  }
});

// --- Wishlist API (JWT required; token email must match the requested email) ---

function requireOwnEmail(req, res, email) {
  if (!email) {
    res.status(400).json({ message: "email is required" });
    return false;
  }
  if (email !== req.user.email) {
    res.status(403).json({ message: "You can only access your own wishlist" });
    return false;
  }
  return true;
}

// GET /api/wishlist?email=... (full product data, newest first)
app.get("/api/wishlist", requireUser, async (req, res) => {
  try {
    const email = req.query.email || "";
    if (!requireOwnEmail(req, res, email)) return;

    const entries = await wishlist.find({ userEmail: email }).sort({ createdAt: -1 }).toArray();
    if (entries.length === 0) return res.json({ items: [], total: 0 });

    const ids = entries.flatMap((e) => (ObjectId.isValid(e.productId) && e.productId.length === 24 ? [new ObjectId(e.productId), e.productId] : [e.productId]));
    const docs = await products.find({ _id: { $in: ids } }).toArray();
    const byId = new Map(docs.map((d) => [String(d._id), d]));

    const items = entries
      .map((e) => {
        const doc = byId.get(String(e.productId));
        return doc ? { ...doc, addedAt: e.createdAt } : null;
      })
      .filter(Boolean);

    res.json({ items, total: items.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load wishlist" });
  }
});

// POST /api/wishlist  { email, productId }
app.post("/api/wishlist", requireUser, async (req, res) => {
  try {
    const email = req.body.email || "";
    const productId = String(req.body.productId || "");
    if (!requireOwnEmail(req, res, email)) return;
    if (!/^[0-9a-fA-F]{24}$/.test(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await findProductById(productId);
    if (!product || product.status !== "Approved") {
      return res.status(404).json({ message: "Product not found" });
    }
    const doc = { userEmail: email, productId, createdAt: new Date().toISOString() };
    const result = await wishlist.insertOne(doc);
    res.status(201).json({ ...doc, _id: result.insertedId });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Already in wishlist" });
    }
    console.error(err);
    res.status(500).json({ message: "Failed to add to wishlist" });
  }
});

// DELETE /api/wishlist/:productId?email=...
app.delete("/api/wishlist/:productId", requireUser, async (req, res) => {
  try {
    const email = req.query.email || "";
    if (!requireOwnEmail(req, res, email)) return;

    const result = await wishlist.deleteOne({ userEmail: email, productId: String(req.params.productId) });
    if (result.deletedCount === 0) return res.status(404).json({ message: "Item not found in wishlist" });
    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to remove from wishlist" });
  }
});

// --- Purchases & Reviews (buyer dashboard) ---

// GET /api/purchases?email=... (own purchases with full product data)
app.get("/api/purchases", requireUser, async (req, res) => {
  try {
    const email = req.query.email || "";
    if (!requireOwnEmail(req, res, email)) return;

    const orders = await purchases.find({ userEmail: email }).sort({ createdAt: -1 }).toArray();
    const enriched = await Promise.all(
      orders.map(async (order) => {
        const product = await findProductById(order.productId);
        return { ...order, product };
      })
    );
    res.json({ purchases: enriched, total: enriched.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load purchases" });
  }
});

// POST /api/reviews { productId, rating, text } (only buyers who purchased)
app.post("/api/reviews", requireUser, async (req, res) => {
  try {
    const productId = String(req.body.productId || "");
    const rating = Number(req.body.rating);
    const text = String(req.body.text || "").trim();

    if (!/^[0-9a-fA-F]{24}$/.test(productId)) return res.status(400).json({ message: "Invalid product id" });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: "Rating must be between 1 and 5" });
    if (text.length < 2) return res.status(400).json({ message: "Please write a short review" });

    const product = await findProductById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const purchase = await purchases.findOne({ userEmail: req.user.email, productId: String(product._id) });
    if (!purchase) return res.status(403).json({ message: "You can only review products you purchased" });

    const doc = { userEmail: req.user.email, userId: req.user.id, productId: String(product._id), rating, text, createdAt: new Date().toISOString() };
    const result = await reviews.insertOne(doc);

    // Blend into the product's existing rating (seeded products already have counts)
    const oldCount = Number(product.totalReviews) || 0;
    const oldAverage = Number(product.averageRating) || 0;
    const newCount = oldCount + 1;
    const newAverage = Math.round(((oldAverage * oldCount + rating) / newCount) * 10) / 10;
    await products.updateOne(
      { _id: product._id },
      { $set: { averageRating: newAverage, totalReviews: newCount } }
    );

    res.status(201).json({ ...doc, _id: result.insertedId });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Already reviewed" });
    console.error(err);
    res.status(500).json({ message: "Failed to save review" });
  }
});

// GET /api/reviews/me?email=... (own reviews with product data)
app.get("/api/reviews/me", requireUser, async (req, res) => {
  try {
    const email = req.query.email || "";
    if (!requireOwnEmail(req, res, email)) return;

    const own = await reviews.find({ userEmail: email }).sort({ createdAt: -1 }).toArray();
    const enriched = await Promise.all(
      own.map(async (review) => ({ ...review, product: await findProductById(review.productId) }))
    );
    res.json({ reviews: enriched, total: enriched.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load reviews" });
  }
});

// GET /api/products/:id/reviews (public list for the product page)
app.get("/api/products/:id/reviews", async (req, res) => {
  try {
    const productId = req.params.id;
    if (!/^[0-9a-fA-F]{24}$/.test(productId)) return res.status(400).json({ message: "Invalid product id" });

    const list = await reviews.find({ productId }).sort({ createdAt: -1 }).toArray();
    const enriched = await Promise.all(
      list.map(async (review) => {
        const reviewer = await findUserById(review.userId);
        return { ...review, reviewerName: reviewer?.name || "Buyer" };
      })
    );
    res.json({ reviews: enriched, total: enriched.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load reviews" });
  }
});

// GET /api/seller/sales (seller only - own sales, gross vs 90% earnings, monthly buckets)
app.get("/api/seller/sales", requireSeller, async (req, res) => {
  try {
    const ownProducts = await products.find({ sellerId: req.user.id }).toArray();
    const ownIds = ownProducts.map((p) => String(p._id));
    const byId = new Map(ownProducts.map((p) => [String(p._id), p]));

    const orders = ownIds.length
      ? await purchases.find({ productId: { $in: ownIds } }).sort({ createdAt: -1 }).toArray()
      : [];

    const sales = orders.map((order) => {
      const grossCents = order.amountCents || 0;
      const earningsCents = Math.floor(grossCents * 0.9); // seller keeps 90%, platform 10%
      const product = byId.get(String(order.productId));
      return {
        _id: order._id,
        productId: order.productId,
        productName: order.productName || product?.productName || "Product",
        thumbnail: product?.thumbnail || "",
        buyerEmail: order.userEmail,
        amountCents: grossCents,
        earningsCents,
        platformFeeCents: grossCents - earningsCents,
        paymentIntentId: order.paymentIntentId || "",
        stripeSessionId: order.stripeSessionId || "",
        status: order.status || "paid",
        createdAt: order.createdAt,
      };
    });

    const grossCents = sales.reduce((s, x) => s + x.amountCents, 0);
    const earningsCents = sales.reduce((s, x) => s + x.earningsCents, 0);

    // Last 6 months (oldest -> newest) for the earnings chart
    const now = new Date();
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthly.push({ label: d.toLocaleString("en", { month: "short" }), year: d.getFullYear(), month: d.getMonth(), grossCents: 0, earningsCents: 0, sales: 0 });
    }
    for (const sale of sales) {
      const d = new Date(sale.createdAt);
      const bucket = monthly.find((m) => m.year === d.getFullYear() && m.month === d.getMonth());
      if (bucket) {
        bucket.sales += 1;
        bucket.grossCents += sale.amountCents;
        bucket.earningsCents += sale.earningsCents;
      }
    }

    res.json({
      sales,
      totalSales: sales.length,
      grossCents,
      earningsCents,
      platformFeeCents: grossCents - earningsCents,
      monthly,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load sales" });
  }
});

// GET /api/seller/reviews (seller only - reviews on own products)
app.get("/api/seller/reviews", requireSeller, async (req, res) => {
  try {
    const ownProducts = await products.find({ sellerId: req.user.id }).toArray();
    const byId = new Map(ownProducts.map((p) => [String(p._id), p]));
    const ownIds = [...byId.keys()];

    const ownReviews = ownIds.length
      ? await reviews.find({ productId: { $in: ownIds } }).sort({ createdAt: -1 }).toArray()
      : [];

    const enriched = await Promise.all(
      ownReviews.map(async (review) => {
        const reviewer = await findUserById(review.userId);
        const product = byId.get(String(review.productId));
        return {
          ...review,
          reviewerName: reviewer?.name || "Buyer",
          productName: product?.productName || "Product",
          thumbnail: product?.thumbnail || "",
        };
      })
    );

    const average = enriched.length ? Math.round((enriched.reduce((s, r) => s + r.rating, 0) / enriched.length) * 10) / 10 : 0;
    res.json({ reviews: enriched, total: enriched.length, averageRating: average });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load reviews" });
  }
});

// --- Stripe webhook: records purchases even if the buyer closes the tab ---
// Instances are created lazily inside the handler so a missing Stripe key
// can never crash the whole API at startup.
async function handleStripeWebhook(req, res) {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set - webhook cannot be verified");
    return res.status(500).json({ message: "Webhook secret not configured" });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    console.error("STRIPE_SECRET_KEY is not set on the server - webhook cannot be processed");
    return res.status(500).json({ message: "Stripe secret key not configured on server" });
  }
  let event;
  try {
    const stripeServer = new Stripe(process.env.STRIPE_SECRET_KEY);
    event = stripeServer.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err.message);
    return res.status(400).json({ message: "Invalid webhook signature" });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      if (session.payment_status === "paid" && session.metadata?.productId) {
        const product = await findProductById(session.metadata.productId);
        if (product) {
          const doc = {
            userId: session.metadata.userId || "",
            userEmail: session.metadata.userEmail || session.customer_email || "",
            productId: String(product._id),
            productName: product.productName || "",
            sellerId: product.sellerId || "",
            sellerName: product.sellerName || "",
            amountCents: session.amount_total || 0,
            currency: session.currency || "usd",
            stripeSessionId: session.id,
            paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || "",
            status: "paid",
            createdAt: new Date().toISOString(),
            source: "webhook",
          };
          try {
            await purchases.insertOne(doc);
            await products.updateOne({ _id: product._id }, { $inc: { totalSales: 1 } });
          } catch (err) {
            if (err.code !== 11000) throw err; // duplicate = success page already recorded it
          }
        }
      }
    }
    res.json({ received: true });
  } catch (err) {
    console.error("Stripe webhook handling failed:", err);
    res.status(500).json({ message: "Webhook handling failed" });
  }
}

// Start the server

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
export default app;