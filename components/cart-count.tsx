"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const fetchCart = async () => {
      const response = await fetch("/api/cart", { cache: "no-store" });
      const data = await response.json();
      setCount(data.totalItems ?? 0);
    };

    fetchCart();
    window.addEventListener("cart-updated", fetchCart);
    return () => window.removeEventListener("cart-updated", fetchCart);
  }, []);

  return (
    <Link href="/cart" className="rounded-full bg-sky-400 px-4 py-2 font-semibold text-slate-950">
      ตะกร้า ({count})
    </Link>
  );
}
