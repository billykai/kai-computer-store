import { AdminPanel } from "@/components/admin-panel";
import { getDashboardData, seedDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await seedDatabase();
  const data = await getDashboardData();

  return (
    <div className="page-shell py-12">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Admin Dashboard</p>
        <h1 className="section-title">ระบบแอดมินอย่างง่าย</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          หน้าแอดมินนี้ตั้งใจให้เริ่มใช้งานเร็ว จึงยังไม่มีระบบล็อกอิน สามารถต่อยอดเพิ่ม authentication ภายหลังได้
        </p>
      </div>

      <AdminPanel data={data} />
    </div>
  );
}
