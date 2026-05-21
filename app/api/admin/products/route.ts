import { NextResponse } from "next/server";

import { createProduct } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    await createProduct({
      slug: payload.slug,
      name: payload.name,
      category: payload.category,
      description: payload.description,
      price: Number(payload.price),
      stock: Number(payload.stock),
      image: payload.image,
      featured: Number(payload.featured ?? 0)
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "เพิ่มสินค้าไม่สำเร็จ" },
      { status: 400 }
    );
  }
}
