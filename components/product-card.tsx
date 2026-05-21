import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="soft-card overflow-hidden">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <Image src={product.image} alt={product.name} fill className="object-cover transition duration-500 hover:scale-105" />
        </div>
      </Link>

      <div className="space-y-4 p-5">
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {product.category}
          </span>
          <Link href={`/products/${product.slug}`} className="block text-lg font-semibold text-slate-950">
            {product.name}
          </Link>
          <p className="text-sm leading-6 text-slate-600">
            {product.description.length > 88 ? `${product.description.slice(0, 88)}...` : product.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">ราคา</p>
            <p className="text-xl font-semibold text-slate-950">{formatPrice(product.price)}</p>
          </div>
          <p className="text-sm font-medium text-slate-500">คงเหลือ {product.stock}</p>
        </div>

        <AddToCartButton productId={product.id} />
      </div>
    </article>
  );
}
