// Seller: Add Product (/dashboard/seller/add-product)
import ProductForm from "@/components/seller/ProductForm";

export default function AddProductPage() {
  return (
    <div>
      <h2 className="mb-5 text-[26px] font-extrabold tracking-[-0.02em]">Add a new product</h2>
      <ProductForm />
    </div>
  );
}
