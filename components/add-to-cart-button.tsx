"use client";

import { useState, useTransition } from "react";

import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  productId: number;
  className?: string;
};

export function AddToCartButton({ productId, className }: AddToCartButtonProps) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAddToCart = () => {
    startTransition(async () => {
      try {
        setMessage("");
        const response = await fetch("/api/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ productId, quantity: 1 })
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "ไม่สามารถเพิ่มสินค้าลงตะกร้าได้");
        }

        window.dispatchEvent(new Event("cart-updated"));
        setMessage("เพิ่มลงตะกร้าแล้ว");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "เกิดข้อผิดพลาด");
      }
    });
  };

  return (
    <div className={cn("space-y-2", className)}>
      <button type="button" onClick={handleAddToCart} disabled={isPending} className="button-primary w-full">
        {isPending ? "กำลังเพิ่ม..." : "เพิ่มลงตะกร้า"}
      </button>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </div>
  );
}
