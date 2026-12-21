// Dashboard labels per role, from pixelmart-design.html.
// Values are empty for now (real data comes from APIs in later steps).

export const dashboardData = {
  buyer: {
    nav: [
      { label: "Overview", href: "/dashboard/buyer" },
      { label: "My Purchases", href: "/dashboard/buyer/my-purchases" },
      { label: "Downloads", href: "/dashboard/buyer/downloads" },
      { label: "My Reviews", href: "/dashboard/buyer/my-reviews" },
      { label: "Wishlist", href: "/dashboard/buyer/wishlist" },
      { label: "Profile", href: "/dashboard/buyer/profile" },
    ],
    stats: ["Total purchases", "Total spent", "Downloadable", "My reviews"],
    chartTitle: "Spending by month ($)",
    sideTitle: "Purchases by category",
    tableTitle: "Recent purchases",
  },
  seller: {
    nav: [
      { label: "Overview", href: "/dashboard/seller" },
      { label: "Add Product", href: "/dashboard/seller/add-product" },
      { label: "My Products", href: "/dashboard/seller/my-products" },
      { label: "Sales", href: "/dashboard/seller/sales" },
      { label: "Earnings", href: "/dashboard/seller/earnings" },
      { label: "Reviews", href: "/dashboard/seller/reviews" },
      { label: "Profile", href: "/dashboard/seller/profile" },
    ],
    stats: ["Total products", "Pending review", "Total sales", "Net earnings"],
    chartTitle: "Monthly earnings ($)",
    sideTitle: "Products by status",
    tableTitle: "Best-selling products",
  },
  admin: {
    nav: [{ label: "Overview", href: "/dashboard/admin" }, { label: "Users", href: "/dashboard/admin/users" }, { label: "Seller Applications", href: "/dashboard/admin/seller-applications" }, { label: "Products", href: "/dashboard/admin/products" }, "Orders", "Payments", "Reviews", { label: "Profile", href: "/dashboard/admin/profile" }],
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
