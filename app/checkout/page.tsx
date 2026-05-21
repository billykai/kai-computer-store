import { CheckoutForm } from "@/components/checkout-form";

export default function CheckoutPage() {
  return (
    <div className="page-shell py-12">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Checkout</p>
        <h1 className="section-title">เช็กเอาท์</h1>
      </div>

      <CheckoutForm />
    </div>
  );
}
