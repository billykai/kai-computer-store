import { NextResponse } from "next/server";

import { updateOrderStatus } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const payload = await request.json();
    await updateOrderStatus(Number(id), payload.status);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "อัปเดตสถานะคำสั่งซื้อไม่สำเร็จ" },
      { status: 400 }
    );
  }
}
