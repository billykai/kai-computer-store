import type { Metadata } from "next";
import Link from "next/link";

import "@/app/globals.css";
import { CartCount } from "@/components/cart-count";

export const metadata: Metadata = {
  title: "Kai Computer",
  description: "ร้านขายอุปกรณ์คอมพิวเตอร์ออนไลน์แบบง่ายด้วย Next.js และ SQLite"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <header className="border-b border-white/10">
          <div className="page-shell flex items-center justify-between py-5">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400 text-lg font-black text-slate-950">
                K
              </div>
              <div>
                <p className="text-lg font-semibold">Kai Computer</p>
                <p className="text-xs text-slate-300">อุปกรณ์คอมพิวเตอร์สำหรับเกมและงานจริง</p>
              </div>
            </Link>

            <nav className="flex items-center gap-2 text-sm text-slate-200 sm:gap-3">
              <Link href="/" className="rounded-full px-4 py-2 transition hover:bg-white/10">
                หน้าแรก
              </Link>
              <Link href="/products" className="rounded-full px-4 py-2 transition hover:bg-white/10">
                สินค้า
              </Link>
              <Link href="/admin" className="rounded-full px-4 py-2 transition hover:bg-white/10">
                แอดมิน
              </Link>
              <CartCount />
            </nav>
          </div>
        </header>

        <main>{children}</main>
      </body>
    </html>
  );
}
