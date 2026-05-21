import { NextResponse } from "next/server";

import { getCartCookie } from "@/lib/cart-cookie";
import { createOrderFromCart } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const cartId = await getCartCookie();
    const payload = await request.json();

    if (!payload.customerName || !payload.phone || !payload.email || !payload.address) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบถ้วน" }, { status: 400 });
    }

    const orderId = await createOrderFromCart(cartId, payload);
    return NextResponse.json({ orderId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "สร้างคำสั่งซื้อไม่สำเร็จ" },
      { status: 400 }
    );
  }
}
