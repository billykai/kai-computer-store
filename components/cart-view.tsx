"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { CartSummary } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export function CartView() {
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const loadCart = async () => {
    const response = await fetch("/api/cart", { cache: "no-store" });
    const data = await response.json();
    setCart(data);
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQuantity = (productId: number, quantity: number) => {
    startTransition(async () => {
      try {
        setError("");
        const response = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "อัปเดตตะกร้าไม่สำเร็จ");
        }
        setCart(data);
        window.dispatchEvent(new Event("cart-updated"));
      } catch (err) {
        setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      }
    });
  };

  const removeItem = (productId: number) => {
    startTransition(async () => {
      try {
        setError("");
        const response = await fetch(`/api/cart?productId=${productId}`, {
          method: "DELETE"
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "ลบสินค้าไม่สำเร็จ");
        }
        setCart(data);
        window.dispatchEvent(new Event("cart-updated"));
      } catch (err) {
        setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      }
    });
  };

  if (!cart) {
    return <div className="soft-card p-6 text-sm text-slate-600">กำลังโหลดตะกร้าสินค้า...</div>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="soft-card p-10 text-center">
        <h2 className="text-2xl font-semibold text-slate-950">ตะกร้ายังว่างอยู่</h2>
        <p className="mt-3 text-sm text-slate-600">เลือกสินค้าที่ต้องการแล้วกลับมาชำระเงินได้ทุกเมื่อ</p>
        <Link href="/products" className="button-primary mt-6">
          ไปเลือกสินค้า
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-4">
        {cart.items.map((item) => (
          <div key={item.productId} className="soft-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <div className="relative h-28 w-full overflow-hidden rounded-2xl bg-slate-100 sm:w-32">
              <Image src={item.image} alt={item.name} fill className="object-cover" />
            </div>

            <div className="flex-1 space-y-2">
              <h3 className="text-lg font-semibold text-slate-950">{item.name}</h3>
              <p className="text-sm text-slate-600">ราคา {formatPrice(item.price)}</p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  disabled={isPending}
                  className="h-10 w-10 rounded-full border border-slate-200 text-lg font-semibold text-slate-800"
                >
                  -
                </button>
                <span className="min-w-10 text-center text-sm font-semibold text-slate-950">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  disabled={isPending}
                  className="h-10 w-10 rounded-full border border-slate-200 text-lg font-semibold text-slate-800"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  disabled={isPending}
                  className="text-sm font-semibold text-rose-600"
                >
                  ลบสินค้า
                </button>
              </div>
            </div>

            <p className="text-lg font-semibold text-slate-950">{formatPrice(item.subtotal)}</p>
          </div>
        ))}
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      </div>

      <aside className="soft-card h-fit p-6">
        <h2 className="text-xl font-semibold text-slate-950">สรุปคำสั่งซื้อ</h2>
        <div className="mt-6 space-y-3 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span>จำนวนสินค้า</span>
            <span>{cart.totalItems} ชิ้น</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-semibold text-slate-950">
            <span>ราคารวมทั้งหมด</span>
            <span>{formatPrice(cart.total)}</span>
          </div>
        </div>

        <Link href="/checkout" className="button-primary mt-6 w-full">
          ไปหน้าเช็กเอาท์
        </Link>
      </aside>
    </div>
  );
}
