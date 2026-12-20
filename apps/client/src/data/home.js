// Temporary sample data copied from pixelmart-design.html.
// Later steps replace this with real data from the Express API (server-side).



export const products = [
  { id: 1, name: "Nova Admin Dashboard UI Kit", category: "UI Kits", price: 49, discountPrice: 39, seller: "Nova Studio", rating: 4.9, reviews: 412, sales: 2840, fileType: "Figma", mock: "dashboard", colorA: "#5a3df0", colorB: "#1b6bff", featured: true },
  { id: 2, name: "LaunchPad SaaS Landing Template", category: "Website Templates", price: 59, discountPrice: 44, seller: "PixelForge", rating: 4.8, reviews: 356, sales: 2310, fileType: "ZIP", mock: "landing", colorA: "#ff5a36", colorB: "#f5a400", featured: true },
  { id: 3, name: "Pixel Icon Pack — 2,400 Icons", category: "Graphics", price: 19, discountPrice: 0, seller: "IconLab", rating: 4.8, reviews: 689, sales: 5120, fileType: "ZIP", mock: "icons", colorA: "#00a878", colorB: "#1b6bff", featured: true },
  { id: 4, name: "Design Systems — Complete Guide", category: "E-books", price: 29, discountPrice: 19, seller: "Maya Chen", rating: 5.0, reviews: 204, sales: 1180, fileType: "PDF", mock: "ebook", colorA: "#141527", colorB: "#5a3df0", featured: true },
  { id: 5, name: "PitchDeck Pro Presentation Kit", category: "Presentations", price: 34, discountPrice: 24, seller: "DeckWorks", rating: 4.7, reviews: 178, sales: 940, fileType: "PPTX", mock: "slides", colorA: "#1b6bff", colorB: "#00a878", featured: true },
  { id: 6, name: "ShopStack E-commerce Source Code", category: "Source Code", price: 89, discountPrice: 69, seller: "CodeNest", rating: 4.9, reviews: 267, sales: 760, fileType: "ZIP", mock: "code", colorA: "#5a3df0", colorB: "#ff5a36", featured: true },
  { id: 7, name: "Foodie Restaurant Website Template", category: "Website Templates", price: 45, discountPrice: 0, seller: "PixelForge", rating: 4.6, reviews: 143, sales: 620, fileType: "ZIP", mock: "landing", colorA: "#00a878", colorB: "#c8f04a", featured: false },
  { id: 8, name: "FinTrack Mobile App UI Kit", category: "UI Kits", price: 54, discountPrice: 39, seller: "Nova Studio", rating: 4.9, reviews: 298, sales: 1740, fileType: "Figma", mock: "mobile", colorA: "#1b6bff", colorB: "#5a3df0", featured: false },
];


export const categories = [
  { name: "Website Templates", countLabel: "3,240 products", color: "#5a3df0", icon: "layout" },
  { name: "UI Kits", countLabel: "2,180 products", color: "#ff5a36", icon: "palette" },
  { name: "Graphics", countLabel: "4,060 products", color: "#00a878", icon: "image" },
  { name: "E-books", countLabel: "1,540 products", color: "#1b6bff", icon: "book" },
  { name: "Presentations", countLabel: "980 products", color: "#f5a400", icon: "present" },
  { name: "Source Code", countLabel: "760 products", color: "#141527", icon: "code" },
];


export const creators = [
  { name: "Nova Studio", role: "UI Kits · Dashboard design", products: 48, salesLabel: "12.4k", rating: "4.9", color: "#5a3df0" },
  { name: "PixelForge", role: "Website templates", products: 36, salesLabel: "9.8k", rating: "4.8", color: "#ff5a36" },
  { name: "Maya Chen", role: "E-books · Design education", products: 14, salesLabel: "6.2k", rating: "5.0", color: "#00a878" },
  { name: "IconLab", role: "Icons & graphics", products: 72, salesLabel: "18.1k", rating: "4.8", color: "#1b6bff" },
];


export const reviews = [
  { name: "Tanvir Ahmed", product: "Nova Admin Dashboard UI Kit", stars: 5, text: "Saved me two weeks. The auto-layout is clean and dark mode just works out of the box.", color: "#5a3df0" },
  { name: "Sarah Kim", product: "LaunchPad SaaS Landing Template", stars: 5, text: "Launched our landing page in a weekend. Conversion went up within the first week.", color: "#ff5a36" },
  { name: "Rahim Uddin", product: "Design Systems — Complete Guide", stars: 5, text: "Finally a design book with real examples instead of theory. Worth every dollar.", color: "#00a878" },
  { name: "Elena Petrova", product: "Pixel Icon Pack — 2,400 Icons", stars: 4, text: "Beautiful consistent style. Would love more finance icons, but updates keep coming.", color: "#1b6bff" },
];

// Small helpers shared by the home components
export function getInitials(name) {
  return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
}

export function formatMoney(amount) {
  return amount % 1 === 0 ? `$${amount}` : `$${amount.toFixed(2)}`;
}

const sellerColors = {
  "Nova Studio": "#5a3df0",
  PixelForge: "#ff5a36",
  IconLab: "#00a878",
  "Maya Chen": "#1b6bff",
  DeckWorks: "#f5a400",
  CodeNest: "#141527",
};

export function getSellerColor(seller) {
  return sellerColors[seller] || "#5a3df0";
}

export function getFinalPrice(product) {
  return product.discountPrice || product.price;
}
