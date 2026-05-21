import { NextResponse } from "next/server";

import { submitPayment } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { orderId, transferReference, slipUrl } = await request.json();

    if (!orderId || (!transferReference && !slipUrl)) {
      return NextResponse.json(
        { error: "กรุณากรอกเลขอ้างอิงการโอนหรือแนบลิงก์สลิป" },
        { status: 400 }
      );
    }

    await submitPayment(Number(orderId), transferReference || "-", slipUrl || "");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "บันทึกการชำระเงินไม่สำเร็จ" },
      { status: 400 }
    );
  }
}
