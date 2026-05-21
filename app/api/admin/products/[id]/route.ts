import { NextResponse } from "next/server";

import { deleteProduct, updateProduct } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const payload = await request.json();
    await updateProduct(Number(id), {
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
      { error: error instanceof Error ? error.message : "แก้ไขสินค้าไม่สำเร็จ" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    await deleteProduct(Number(id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "ลบสินค้าไม่สำเร็จ" },
      { status: 400 }
    );
  }
}
