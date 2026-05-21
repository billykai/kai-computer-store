import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import { getFeaturedProducts, seedDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await seedDatabase();
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="pb-16">
      <section className="page-shell pt-10 sm:pt-14">
        <div className="glass-panel overflow-hidden p-8 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-6">
              <span className="inline-flex rounded-full border border-sky-300/30 bg-sky-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">
                Kai Computer Store
              </span>
              <div className="space-y-4">
                <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                  ร้านขายอุปกรณ์คอมพิวเตอร์ที่เลือกของให้พร้อมใช้จริง
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                  เมาส์ คีย์บอร์ด หูฟัง จอคอม SSD RAM การ์ดจอ และอุปกรณ์เสริมต่าง ๆ
                  พร้อมระบบสั่งซื้อออนไลน์ เช็กเอาท์ และแจ้งชำระเงินแบบโอนเงิน
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/products" className="button-primary">
                  ดูสินค้าทั้งหมด
                </Link>
                <Link href="/admin" className="button-secondary border-white/15 bg-white/10 text-white hover:bg-white/15 hover:text-white">
                  จัดการร้านค้า
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["จัดส่งเร็ว", "เตรียมออเดอร์ภายใน 24 ชั่วโมง"],
                ["ชำระเงินง่าย", "รองรับโอนเงินและแนบหลักฐานได้ทันที"],
                ["คัดสินค้า", "มีทั้งเกมมิ่งและใช้งานทั่วไป"],
                ["แอดมินพร้อมใช้", "เพิ่มสินค้า อัปเดตสถานะออเดอร์ได้"]
              ].map(([title, text]) => (
                <div key={title} className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <p className="mb-2 text-lg font-semibold text-white">{title}</p>
                  <p className="text-sm leading-6 text-slate-300">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">
              Popular Picks
            </p>
            <h2 className="section-title">สินค้ายอดนิยม</h2>
          </div>
          <Link href="/products" className="text-sm font-semibold text-sky-700">
            ดูทั้งหมด
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
