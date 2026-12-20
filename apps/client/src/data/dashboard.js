// Dashboard labels per role, from pixelmart-design.html.
// Values are empty for now (real data comes from APIs in later steps).

export const dashboardData = {
  buyer: {
    nav: ["Overview", "My Purchases", "Downloads", "My Reviews", "Wishlist", "Profile"],
    stats: ["Total purchases", "Total spent", "Downloadable", "My reviews"],
    chartTitle: "Spending by month ($)",
    sideTitle: "Purchases by category",
    tableTitle: "Recent purchases",
  },
  seller: {
    nav: ["Overview", "Add Product", "My Products", "Sales", "Earnings", "Reviews", "Profile"],
    stats: ["Total products", "Pending review", "Total sales", "Net earnings"],
    chartTitle: "Monthly earnings ($)",
    sideTitle: "Products by status",
    tableTitle: "Best-selling products",
  },
  admin: {
    nav: ["Overview", "Users", "Seller Applications", "Products", "Orders", "Payments", "Reviews"],
    stats: ["Total users", "Sellers", "Pending approvals", "Gross revenue"],
    chartTitle: "Monthly revenue ($)",
    sideTitle: "Users by role",
    tableTitle: "Pending approvals",
  },
};

export const roleColors = {
  buyer: "#5a3df0",
  seller: "#ff5a36",
  admin: "#141527",
};

export const roleLabels = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
};
