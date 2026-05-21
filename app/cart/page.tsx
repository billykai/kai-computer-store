import { CartView } from "@/components/cart-view";

export default function CartPage() {
  return (
    <div className="page-shell py-12">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Your Cart</p>
        <h1 className="section-title">ตะกร้าสินค้า</h1>
      </div>

      <CartView />
    </div>
  );
}
