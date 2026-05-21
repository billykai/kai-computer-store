import { notFound } from "next/navigation";

import { PaymentForm } from "@/components/payment-form";
import { getOrderById } from "@/lib/db";
import { formatPrice, orderStatusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PaymentPage({
  params
}: {
  params: { orderId: string };
}) {
  const { orderId } = params;
  const orderData = await getOrderById(Number(orderId));

  if (!orderData.order || !orderData.payment) {
    notFound();
  }

  return (
    <div className="page-shell py-12">
      <div className="mb-8 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Bank Transfer</p>
        <h1 className="section-title">ชำระเงินคำสั่งซื้อ #{orderData.order.id}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="status-pill bg-amber-100 text-amber-700">
            สถานะ: {orderStatusLabel(orderData.order.status)}
          </span>
          <span className="font-semibold text-slate-700">ยอดชำระ {formatPrice(orderData.order.total_amount)}</span>
        </div>
      </div>

      <PaymentForm
        orderId={orderData.order.id}
        bankName={orderData.payment.bank_name}
        accountName={orderData.payment.account_name}
        accountNumber={orderData.payment.account_number}
        qrCode={orderData.payment.qr_code}
      />
    </div>
  );
}
