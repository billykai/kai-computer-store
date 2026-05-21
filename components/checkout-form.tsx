"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { CartSummary } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const initialForm = {
  customerName: "",
  phone: "",
  email: "",
  address: ""
};

export function CheckoutForm() {
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const loadCart = async () => {
      const response = await fetch("/api/cart", { cache: "no-store" });
      const data = await response.json();
      setCart(data);
    };
    loadCart();
  }, []);

  const submitOrder = () => {
    startTransition(async () => {
      try {
        setError("");
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "สร้างคำสั่งซื้อไม่สำเร็จ");
        }

        window.dispatchEvent(new Event("cart-updated"));
        router.push(`/payment/${data.orderId}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      }
    });
  };

  if (!cart) {
    return <div className="soft-card p-6 text-sm text-slate-600">กำลังโหลดข้อมูล...</div>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="soft-card p-6 sm:p-8">
        <h2 className="text-2xl font-semibold text-slate-950">ข้อมูลจัดส่ง</h2>
        <div className="mt-6 grid gap-4">
          <input
            className="input-field"
            placeholder="ชื่อ-นามสกุล"
            value={form.customerName}
            onChange={(event) => setForm((prev) => ({ ...prev, customerName: event.target.value }))}
          />
          <input
            className="input-field"
            placeholder="เบอร์โทร"
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
          />
          <input
            className="input-field"
            placeholder="อีเมล"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          />
          <textarea
            className="input-field min-h-32"
            placeholder="ที่อยู่จัดส่ง"
            value={form.address}
            onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
          />
        </div>

        {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

        <button type="button" onClick={submitOrder} disabled={isPending} className="button-primary mt-6 w-full">
          {isPending ? "กำลังยืนยัน..." : "ยืนยันคำสั่งซื้อ"}
        </button>
      </div>

      <aside className="soft-card p-6 sm:p-8">
        <h2 className="text-2xl font-semibold text-slate-950">สรุปรายการสินค้า</h2>
        <div className="mt-6 space-y-4">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="font-semibold text-slate-950">{item.name}</p>
                <p className="text-sm text-slate-500">จำนวน {item.quantity}</p>
              </div>
              <p className="font-semibold text-slate-950">{formatPrice(item.subtotal)}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-lg font-semibold text-slate-950">
          <span>รวมทั้งหมด</span>
          <span>{formatPrice(cart.total)}</span>
        </div>
      </aside>
    </div>
  );
}
