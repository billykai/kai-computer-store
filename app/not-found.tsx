import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="page-shell flex min-h-[60vh] items-center justify-center py-16">
      <div className="soft-card max-w-lg p-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-950">ไม่พบหน้าที่คุณกำลังหา</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          ลองกลับไปหน้าแรกหรือเปิดหน้าสินค้าเพื่อเลือกอุปกรณ์ที่ต้องการได้เลย
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="button-primary">
            กลับหน้าแรก
          </Link>
          <Link href="/products" className="button-secondary">
            ดูสินค้า
          </Link>
        </div>
      </div>
    </div>
  );
}
