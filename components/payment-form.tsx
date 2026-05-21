"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type PaymentFormProps = {
  orderId: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  qrCode: string;
};

export function PaymentForm({
  orderId,
  bankName,
  accountName,
  accountNumber,
  qrCode
}: PaymentFormProps) {
  const [transferReference, setTransferReference] = useState("");
  const [slipUrl, setSlipUrl] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const submitPayment = () => {
    startTransition(async () => {
      try {
        setMessage("");
        const response = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, transferReference, slipUrl })
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "ส่งข้อมูลการชำระเงินไม่สำเร็จ");
        }

        setMessage("ส่งข้อมูลเรียบร้อย สถานะคำสั่งซื้อเปลี่ยนเป็น รอตรวจสอบการชำระเงิน");
        router.refresh();
      } catch (err) {
        setMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="soft-card p-6 sm:p-8">
        <h2 className="text-2xl font-semibold text-slate-950">โอนเงินเข้าบัญชี</h2>
        <div className="mt-6 space-y-4 rounded-3xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">ธนาคาร</p>
          <p className="text-lg font-semibold text-slate-950">{bankName}</p>
          <p className="text-sm text-slate-500">ชื่อบัญชี</p>
          <p className="text-lg font-semibold text-slate-950">{accountName}</p>
          <p className="text-sm text-slate-500">เลขที่บัญชี</p>
          <p className="text-lg font-semibold text-slate-950">{accountNumber}</p>
        </div>

        <div className="relative mt-6 aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <Image src={qrCode} alt="QR payment" fill className="object-contain p-6" />
        </div>
      </div>

      <div className="soft-card p-6 sm:p-8">
        <h2 className="text-2xl font-semibold text-slate-950">แจ้งการชำระเงิน</h2>
        <div className="mt-6 grid gap-4">
          <input
            className="input-field"
            placeholder="เลขอ้างอิงการโอน"
            value={transferReference}
            onChange={(event) => setTransferReference(event.target.value)}
          />
          <input
            className="input-field"
            placeholder="ลิงก์สลิป (ตัวอย่างเช่น Google Drive / Imgur)"
            value={slipUrl}
            onChange={(event) => setSlipUrl(event.target.value)}
          />
        </div>

        {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}

        <button type="button" onClick={submitPayment} disabled={isPending} className="button-primary mt-6 w-full">
          {isPending ? "กำลังส่ง..." : "ส่งข้อมูลการชำระเงิน"}
        </button>
      </div>
    </div>
  );
}
