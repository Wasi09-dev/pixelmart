// API service layer: all server (Express/MongoDB) calls go through here.
// Components use these helpers instead of writing fetch() themselves.

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Turn a real MongoDB product document into the shape ProductCard expects.
const mockByCategory = {
  "Website Templates": "landing",
  "UI Kits": "dashboard",
  Graphics: "icons",
  "Graphics & Illustrations": "icons",
  "E-books": "ebook",
  Presentations: "slides",
  "Presentation Templates": "slides",
  "Source Code": "code",
};

const colorsByCategory = {
  "Website Templates": ["#ff5a36", "#f5a400"],
  "UI Kits": ["#5a3df0", "#1b6bff"],
  Graphics: ["#00a878", "#1b6bff"],
  "Graphics & Illustrations": ["#00a878", "#1b6bff"],
  "E-books": ["#141527", "#5a3df0"],
  Presentations: ["#1b6bff", "#00a878"],
  "Presentation Templates": ["#1b6bff", "#00a878"],
  "Source Code": ["#5a3df0", "#ff5a36"],
};

export function mapProduct(doc) {
  const [colorA, colorB] = colorsByCategory[doc.category] || ["#5a3df0", "#1b6bff"];
  const regularPrice = doc.regularPrice ?? doc.price ?? 0;
  const discountPrice = doc.discountPrice > 0 ? doc.discountPrice : 0;

  return {
    id: doc._id,
    name: doc.productName || doc.name || "Untitled product",
    category: doc.category || "General",
    price: regularPrice,
    discountPrice,
    seller: doc.sellerName || doc.seller || "Unknown seller",
    rating: doc.averageRating ?? doc.rating ?? 0,
    reviews: doc.totalReviews ?? doc.reviews ?? 0,
    sales: doc.totalSales ?? doc.sales ?? 0,
    fileType: doc.fileType || "",
    fileSize: doc.fileSize || doc.size || "",
    thumbnail: doc.thumbnail || "",
    previewImages: doc.previewImages || [],
    description: doc.shortDescription || doc.description || "",
    fullDescription: doc.fullDescription || "",
    sellerId: doc.sellerId || "",
    status: doc.status || "",
    createdAt: doc.createdAt || "",
    tags: doc.tags || [],
    mock: mockByCategory[doc.category] || "dashboard",
    colorA,
    colorB,
  };
}

async function apiGet(path, params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }
  const query = search.toString();
  const res = await fetch(`${API_URL}${path}${query ? `?${query}` : ""}`);
  if (!res.ok) throw new Error(`API request failed: ${res.status} ${path}`);
  return res.json();
}

// Explore page data: search, filters, sort and pagination all happen on the server.
// Params: { q, category: [], fileType: [], min, max, rating, sort, page, limit, featured }
export async function getProducts(params = {}) {
  const data = await apiGet("/api/products", params);
  return { ...data, products: (data.products || []).map(mapProduct) };
}

// Home page "Featured Products" (top rated on the server)
export async function getFeaturedProducts() {
  const data = await getProducts({ featured: 1 });
  return data.products;
}

// Home page "Trending" (best selling on the server)
export async function getTrendingProducts(limit = 4) {
  const data = await getProducts({ sort: "popular", limit });
  return data.products;
}

// Filter sidebar lists, taken from the real products in MongoDB
export async function getProductMeta() {
  return apiGet("/api/products/meta");
}

// Single product (product detail page, later step)
export async function getProductById(id) {
  const doc = await apiGet(`/api/products/${id}`);
  return mapProduct(doc);
}

// --- Write helpers (seller). The API is protected by a JWT from Better Auth. ---
const AUTH_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// Ask Better Auth (Next.js, same origin as this app) for a short-lived JWT.
// The login cookie goes along automatically; the server verifies the token.
async function getAccessToken() {
  const res = await fetch(`${AUTH_URL}/api/auth/token`, { credentials: "include" });
  if (!res.ok) throw new Error("Please log in as a seller to continue");
  const data = await res.json();
  return data.token;
}

async function apiWrite(method, path, body) {
  const token = await getAccessToken();
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `API request failed: ${res.status} ${path}`);
    error.status = res.status;
    throw error;
  }
  return data;
}

// Seller's own products (all statuses, for My Products)
export async function getMyProducts(sellerId) {
  const data = await getProducts({ sellerId, mine: 1, limit: 24, sort: "recent" });
  return data.products;
}

// POST /api/products
export async function createProduct(productData) {
  const doc = await apiWrite("POST", "/api/products", productData);
  return mapProduct(doc);
}

// PUT /api/products/:id
export async function updateProduct(id, productData) {
  const doc = await apiWrite("PUT", `/api/products/${id}`, productData);
  return mapProduct(doc);
}

// DELETE /api/products/:id
export async function deleteProduct(id) {
  return apiWrite("DELETE", `/api/products/${id}`);
}

// --- Admin: users (admin JWT required, verified on the server) ---

// GET /api/admin/users
export async function getUsers() {
  const data = await apiWrite("GET", "/api/admin/users");
  return data.users || [];
}

// PATCH /api/admin/users/:id/role
export async function updateUserRole(id, role) {
  return apiWrite("PATCH", `/api/admin/users/${id}/role`, { role });
}

// PATCH /api/admin/users/:id/ban
export async function setUserBanned(id, banned) {
  return apiWrite("PATCH", `/api/admin/users/${id}/ban`, { banned });
}

// GET /api/admin/products (all products, any status - admin only)
export async function getAdminProducts() {
  const data = await apiWrite("GET", "/api/admin/products");
  return (data.products || []).map(mapProduct);
}

// --- Seller applications (buyer applies, admin approves/rejects) ---

// POST /api/seller-applications { email, phone }
export async function submitSellerApplication(email, phone) {
  return apiWrite("POST", "/api/seller-applications", { email, phone });
}

// GET /api/seller-applications/me (own application, or null)
export async function getMySellerApplication() {
  const data = await apiWrite("GET", "/api/seller-applications/me");
  return data.application || null;
}

// GET /api/admin/seller-applications (admin only)
export async function getSellerApplications() {
  const data = await apiWrite("GET", "/api/admin/seller-applications");
  return data.applications || [];
}

// PATCH /api/admin/seller-applications/:id/status { status }
export async function setSellerApplicationStatus(id, status) {
  return apiWrite("PATCH", `/api/admin/seller-applications/${id}/status`, { status });
}

// --- Wishlist (JWT required; the token's email must match the account) ---

// GET /api/wishlist?email=... (full product data)
export async function getWishlist(email) {
  const data = await apiWrite("GET", `/api/wishlist?email=${encodeURIComponent(email)}`);
  return (data.items || []).map((doc) => ({ ...mapProduct(doc), addedAt: doc.addedAt || "" }));
}

// POST /api/wishlist { email, productId } - throws with status 409 if already added
export async function addToWishlist(email, productId) {
  return apiWrite("POST", "/api/wishlist", { email, productId });
}

// DELETE /api/wishlist/:productId?email=...
export async function removeFromWishlist(email, productId) {
  return apiWrite("DELETE", `/api/wishlist/${productId}?email=${encodeURIComponent(email)}`);
}

// --- Purchases & Reviews (buyer dashboard) ---

// GET /api/purchases?email=... (own purchases with product data attached)
export async function getMyPurchases(email) {
  const data = await apiWrite("GET", `/api/purchases?email=${encodeURIComponent(email)}`);
  return (data.purchases || []).map((order) => ({
    ...order,
    product: order.product ? mapProduct(order.product) : null,
  }));
}

// POST /api/reviews { productId, rating, text } (only after purchase; duplicate -> 409)
export async function createReview(productId, rating, text) {
  return apiWrite("POST", "/api/reviews", { productId, rating, text });
}

// GET /api/seller/sales (seller only: own sales + gross/earnings/monthly)
export async function getSellerSales() {
  return apiWrite("GET", "/api/seller/sales");
}

// GET /api/seller/reviews (seller only: reviews on own products)
export async function getSellerReviews() {
  return apiWrite("GET", "/api/seller/reviews");
}

// GET /api/admin/overview (admin only: user/seller/pending/revenue stats)
export async function getAdminOverview() {
  return apiWrite("GET", "/api/admin/overview");
}

// GET /api/reviews/me?email=... (own reviews with product data attached)
export async function getMyReviews(email) {
  const data = await apiWrite("GET", `/api/reviews/me?email=${encodeURIComponent(email)}`);
  return (data.reviews || []).map((review) => ({
    ...review,
    product: review.product ? mapProduct(review.product) : null,
  }));
}

// GET /api/products/:id/reviews (public, for the product details page)
export async function getProductReviews(productId) {
  const data = await apiGet(`/api/products/${productId}/reviews`);
  return data.reviews || [];
}
