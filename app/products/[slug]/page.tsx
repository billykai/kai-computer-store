import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { getProductBySlug, seedDatabase } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params
}: {
  params: { slug: string };
}) {
  await seedDatabase();
  const { slug } = params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="page-shell py-12">
      <Link href="/products" className="mb-6 inline-flex text-sm font-semibold text-sky-700">
        กลับไปหน้าสินค้าทั้งหมด
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="soft-card p-6">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-100">
            <Image src={product.image} alt={product.name} fill className="object-cover" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
              {product.category}
            </span>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {product.name}
            </h1>
            <p className="text-sm leading-7 text-slate-600">{product.description}</p>
          </div>

          <div className="soft-card p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">ราคา</p>
                <p className="text-3xl font-semibold text-slate-950">{formatPrice(product.price)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">จำนวนคงเหลือ</p>
                <p className="text-lg font-semibold text-slate-950">{product.stock} ชิ้น</p>
              </div>
            </div>

            <div className="mt-6">
              <AddToCartButton productId={product.id} className="w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
