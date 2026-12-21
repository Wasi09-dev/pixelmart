// Shared formatting helpers used across the whole client
// (moved from data/home.js - they are not home-specific).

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
