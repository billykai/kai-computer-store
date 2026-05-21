"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { DashboardData, OrderStatus, Product } from "@/lib/types";
import { formatDate, formatPrice, orderStatusLabel } from "@/lib/utils";

const emptyProduct = {
  slug: "",
  name: "",
  category: "",
  description: "",
  price: 0,
  stock: 0,
  image: "/products/accessory.svg",
  featured: 0
};

const statusOptions: OrderStatus[] = [
  "awaiting_payment",
  "payment_under_review",
  "paid",
  "shipping",
  "completed"
];

export function AdminPanel({ data }: { data: DashboardData }) {
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const submitProduct = () => {
    startTransition(async () => {
      try {
        setMessage("");
        const response = await fetch(
          editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
          {
            method: editingId ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form)
          }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "บันทึกสินค้าไม่สำเร็จ");
        }
        setForm(emptyProduct);
        setEditingId(null);
        setMessage("บันทึกสินค้าเรียบร้อย");
        router.refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "เกิดข้อผิดพลาด");
      }
    });
  };

  const handleDelete = (id: number) => {
    startTransition(async () => {
      const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (response.ok) {
        router.refresh();
      }
    });
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      slug: product.slug,
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price,
      stock: product.stock,
      image: product.image,
      featured: product.featured
    });
  };

  const updateStatus = (orderId: number, status: OrderStatus) => {
    startTransition(async () => {
      await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      router.refresh();
    });
  };

  return (
    <div className="grid gap-8">
      <section className="soft-card p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Products</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">จัดการสินค้า</h2>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyProduct);
              }}
              className="button-secondary"
            >
              ยกเลิกแก้ไข
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <input className="input-field" placeholder="slug" value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} />
          <input className="input-field" placeholder="ชื่อสินค้า" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          <input className="input-field" placeholder="หมวดหมู่" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
          <input className="input-field" placeholder="รูปสินค้า เช่น /products/mouse.svg" value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} />
          <input className="input-field" placeholder="ราคา" type="number" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))} />
          <input className="input-field" placeholder="สต็อก" type="number" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: Number(e.target.value) }))} />
        </div>
        <textarea
          className="input-field mt-4 min-h-28"
          placeholder="รายละเอียดสินค้า"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />

        <label className="mt-4 flex items-center gap-3 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(form.featured)}
            onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked ? 1 : 0 }))}
          />
          แสดงเป็นสินค้ายอดนิยม
        </label>

        {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}

        <button type="button" onClick={submitProduct} disabled={isPending} className="button-primary mt-6">
          {editingId ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
        </button>
      </section>

      <section className="soft-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-2xl font-semibold text-slate-950">รายการสินค้า</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4">สินค้า</th>
                <th className="px-6 py-4">ราคา</th>
                <th className="px-6 py-4">สต็อก</th>
                <th className="px-6 py-4">หมวดหมู่</th>
                <th className="px-6 py-4">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {data.products.map((product) => (
                <tr key={product.id} className="border-t border-slate-100 text-slate-700">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-950">{product.name}</div>
                    <div className="text-xs text-slate-500">{product.slug}</div>
                  </td>
                  <td className="px-6 py-4">{formatPrice(product.price)}</td>
                  <td className="px-6 py-4">{product.stock}</td>
                  <td className="px-6 py-4">{product.category}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => handleEdit(product)} className="font-semibold text-sky-700">
                        แก้ไข
                      </button>
                      <button type="button" onClick={() => handleDelete(product.id)} className="font-semibold text-rose-600">
                        ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="soft-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-2xl font-semibold text-slate-950">รายการคำสั่งซื้อ</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4">คำสั่งซื้อ</th>
                <th className="px-6 py-4">ลูกค้า</th>
                <th className="px-6 py-4">จำนวน</th>
                <th className="px-6 py-4">ยอดรวม</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4">วันที่</th>
              </tr>
            </thead>
            <tbody>
              {data.orders.map((order) => (
                <tr key={order.id} className="border-t border-slate-100 text-slate-700">
                  <td className="px-6 py-4 font-semibold text-slate-950">#{order.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-950">{order.customer_name}</div>
                    <div className="text-xs text-slate-500">{order.phone}</div>
                  </td>
                  <td className="px-6 py-4">{order.item_count} ชิ้น</td>
                  <td className="px-6 py-4">{formatPrice(order.total_amount)}</td>
                  <td className="px-6 py-4">
                    <select
                      className="rounded-xl border border-slate-200 px-3 py-2"
                      value={order.status}
                      onChange={(event) => updateStatus(order.id, event.target.value as OrderStatus)}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {orderStatusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4">{formatDate(order.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
