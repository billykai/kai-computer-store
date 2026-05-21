import { ProductCard } from "@/components/product-card";
import { getAllProducts, seedDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await seedDatabase();
  const products = await getAllProducts();

  return (
    <div className="page-shell py-12">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">
          Product Catalog
        </p>
        <h1 className="section-title">สินค้าทั้งหมด</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          เลือกอุปกรณ์คอมพิวเตอร์ที่เหมาะกับการเล่นเกม การทำงาน และการอัปเกรดเครื่องของคุณ
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
