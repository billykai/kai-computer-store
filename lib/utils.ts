import clsx from "clsx";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function orderStatusLabel(status: string) {
  const labels: Record<string, string> = {
    awaiting_payment: "รอชำระเงิน",
    payment_under_review: "รอตรวจสอบ",
    paid: "ชำระแล้ว",
    shipping: "กำลังจัดส่ง",
    completed: "สำเร็จ"
  };

  return labels[status] ?? status;
}

export function generateCartId() {
  return `cart_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
