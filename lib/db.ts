import postgres, { Sql } from "postgres";

import { sampleProducts } from "@/lib/seed-data";
import {
  CartSummary,
  DashboardData,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  Product
} from "@/lib/types";
import { generateCartId } from "@/lib/utils";

type DbClient = Sql<Record<string, unknown>>;

declare global {
  // eslint-disable-next-line no-var
  var __sqlClient: DbClient | undefined;
  // eslint-disable-next-line no-var
  var __dbInitPromise: Promise<void> | undefined;
}

function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;

  if (!databaseUrl) {
    throw new Error("Missing DATABASE_URL or POSTGRES_URL environment variable");
  }

  return databaseUrl;
}

function getSql() {
  if (!global.__sqlClient) {
    global.__sqlClient = postgres(getDatabaseUrl(), {
      ssl: process.env.POSTGRES_SSL === "disable" ? false : "require",
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 15
    });
  }

  return global.__sqlClient;
}

async function initializeDatabase() {
  if (!global.__dbInitPromise) {
    global.__dbInitPromise = (async () => {
      const sql = getSql();

      await sql.unsafe(`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL,
          price NUMERIC(12, 2) NOT NULL,
          stock INTEGER NOT NULL DEFAULT 0,
          image TEXT NOT NULL,
          featured INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS carts (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cart_items (
          id SERIAL PRIMARY KEY,
          cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
          product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          quantity INTEGER NOT NULL DEFAULT 1,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE(cart_id, product_id)
        );

        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          customer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT NOT NULL,
          address TEXT NOT NULL,
          total_amount NUMERIC(12, 2) NOT NULL,
          status TEXT NOT NULL DEFAULT 'awaiting_payment',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS order_items (
          id SERIAL PRIMARY KEY,
          order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
          product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
          product_name TEXT NOT NULL,
          price NUMERIC(12, 2) NOT NULL,
          quantity INTEGER NOT NULL,
          image TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS payments (
          id SERIAL PRIMARY KEY,
          order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
          bank_name TEXT NOT NULL,
          account_name TEXT NOT NULL,
          account_number TEXT NOT NULL,
          qr_code TEXT NOT NULL,
          transfer_reference TEXT,
          slip_url TEXT,
          status TEXT NOT NULL DEFAULT 'awaiting_transfer',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })();
  }

  await global.__dbInitPromise;
}

async function getDb() {
  await initializeDatabase();
  return getSql();
}

function normalizeProduct(row: Product): Product {
  return {
    ...row,
    id: Number(row.id),
    price: Number(row.price),
    stock: Number(row.stock),
    featured: Number(row.featured)
  };
}

function normalizeOrder(row: Order): Order {
  return {
    ...row,
    id: Number(row.id),
    total_amount: Number(row.total_amount)
  };
}

function normalizeOrderItem(row: OrderItem): OrderItem {
  return {
    ...row,
    id: Number(row.id),
    order_id: Number(row.order_id),
    product_id: Number(row.product_id),
    price: Number(row.price),
    quantity: Number(row.quantity)
  };
}

function normalizePayment(row: Payment): Payment {
  return {
    ...row,
    id: Number(row.id),
    order_id: Number(row.order_id)
  };
}

export async function seedDatabase() {
  const sql = await getDb();
  const rows = await sql<{ count: number }[]>`SELECT COUNT(*)::int AS count FROM products`;
  const count = rows[0]?.count ?? 0;

  if (count > 0) {
    return { inserted: 0, skipped: true };
  }

  for (const product of sampleProducts) {
    await sql`
      INSERT INTO products (slug, name, category, description, price, stock, image, featured)
      VALUES (
        ${product.slug},
        ${product.name},
        ${product.category},
        ${product.description},
        ${product.price},
        ${product.stock},
        ${product.image},
        ${product.featured}
      )
    `;
  }

  return { inserted: sampleProducts.length, skipped: false };
}

export async function getFeaturedProducts() {
  const sql = await getDb();
  const rows = await sql<Product[]>`
    SELECT * FROM products
    WHERE featured = 1
    ORDER BY created_at DESC
    LIMIT 4
  `;

  return rows.map(normalizeProduct);
}

export async function getAllProducts() {
  const sql = await getDb();
  const rows = await sql<Product[]>`SELECT * FROM products ORDER BY id DESC`;
  return rows.map(normalizeProduct);
}

export async function getProductById(id: number) {
  const sql = await getDb();
  const rows = await sql<Product[]>`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
  return rows[0] ? normalizeProduct(rows[0]) : undefined;
}

export async function getProductBySlug(slug: string) {
  const sql = await getDb();
  const rows = await sql<Product[]>`SELECT * FROM products WHERE slug = ${slug} LIMIT 1`;
  return rows[0] ? normalizeProduct(rows[0]) : undefined;
}

export async function ensureCart(cartId?: string) {
  const sql = await getDb();
  const finalCartId = cartId || generateCartId();

  await sql`
    INSERT INTO carts (id, updated_at)
    VALUES (${finalCartId}, NOW())
    ON CONFLICT (id) DO NOTHING
  `;

  return finalCartId;
}

export async function getCartSummary(cartId?: string): Promise<CartSummary> {
  const finalCartId = await ensureCart(cartId);
  const sql = await getDb();

  const rows = await sql<
    Array<{
      productId: number;
      quantity: number;
      name: string;
      price: number;
      stock: number;
      image: string;
      subtotal: number;
    }>
  >`
    SELECT
      p.id AS "productId",
      ci.quantity,
      p.name,
      p.price::float8 AS price,
      p.stock,
      p.image,
      (p.price * ci.quantity)::float8 AS subtotal
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = ${finalCartId}
    ORDER BY ci.id DESC
  `;

  const items = rows.map((item) => ({
    ...item,
    productId: Number(item.productId),
    quantity: Number(item.quantity),
    price: Number(item.price),
    stock: Number(item.stock),
    subtotal: Number(item.subtotal)
  }));

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    cartId: finalCartId,
    items,
    total,
    totalItems
  };
}

export async function addToCart(cartId: string | undefined, productId: number, quantity = 1) {
  const finalCartId = await ensureCart(cartId);
  const sql = await getDb();
  const product = await getProductById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  if (product.stock < 1) {
    throw new Error("Product is out of stock");
  }

  const currentRows = await sql<{ quantity: number }[]>`
    SELECT quantity
    FROM cart_items
    WHERE cart_id = ${finalCartId} AND product_id = ${productId}
    LIMIT 1
  `;
  const nextQuantity = (currentRows[0]?.quantity ?? 0) + quantity;

  if (nextQuantity > product.stock) {
    throw new Error("Requested quantity exceeds stock");
  }

  await sql`
    INSERT INTO cart_items (cart_id, product_id, quantity)
    VALUES (${finalCartId}, ${productId}, ${nextQuantity})
    ON CONFLICT (cart_id, product_id)
    DO UPDATE SET quantity = EXCLUDED.quantity
  `;

  await sql`UPDATE carts SET updated_at = NOW() WHERE id = ${finalCartId}`;
  return getCartSummary(finalCartId);
}

export async function updateCartItem(cartId: string | undefined, productId: number, quantity: number) {
  const finalCartId = await ensureCart(cartId);
  const sql = await getDb();
  const product = await getProductById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  if (quantity <= 0) {
    await sql`DELETE FROM cart_items WHERE cart_id = ${finalCartId} AND product_id = ${productId}`;
  } else {
    if (quantity > product.stock) {
      throw new Error("Requested quantity exceeds stock");
    }

    await sql`
      UPDATE cart_items
      SET quantity = ${quantity}
      WHERE cart_id = ${finalCartId} AND product_id = ${productId}
    `;
  }

  await sql`UPDATE carts SET updated_at = NOW() WHERE id = ${finalCartId}`;
  return getCartSummary(finalCartId);
}

export async function removeCartItem(cartId: string | undefined, productId: number) {
  const finalCartId = await ensureCart(cartId);
  const sql = await getDb();

  await sql`DELETE FROM cart_items WHERE cart_id = ${finalCartId} AND product_id = ${productId}`;
  await sql`UPDATE carts SET updated_at = NOW() WHERE id = ${finalCartId}`;
  return getCartSummary(finalCartId);
}

export async function clearCart(cartId: string) {
  const sql = await getDb();
  await sql`DELETE FROM cart_items WHERE cart_id = ${cartId}`;
  await sql`UPDATE carts SET updated_at = NOW() WHERE id = ${cartId}`;
}

type CheckoutInput = {
  customerName: string;
  phone: string;
  email: string;
  address: string;
};

export async function createOrderFromCart(cartId: string | undefined, input: CheckoutInput) {
  const finalCartId = await ensureCart(cartId);
  const sql = await getDb();
  const cart = await getCartSummary(finalCartId);

  if (cart.items.length === 0) {
    throw new Error("Your cart is empty");
  }

  for (const item of cart.items) {
    if (item.quantity > item.stock) {
      throw new Error(`Insufficient stock for ${item.name}`);
    }
  }

  return sql.begin(async (tx) => {
    const orderRows = await tx<{ id: number }[]>`
      INSERT INTO orders (customer_name, phone, email, address, total_amount, status)
      VALUES (
        ${input.customerName},
        ${input.phone},
        ${input.email},
        ${input.address},
        ${cart.total},
        'awaiting_payment'
      )
      RETURNING id
    `;

    const orderId = Number(orderRows[0].id);

    for (const item of cart.items) {
      await tx`
        INSERT INTO order_items (order_id, product_id, product_name, price, quantity, image)
        VALUES (
          ${orderId},
          ${item.productId},
          ${item.name},
          ${item.price},
          ${item.quantity},
          ${item.image}
        )
      `;

      await tx`
        UPDATE products
        SET stock = stock - ${item.quantity}
        WHERE id = ${item.productId}
      `;
    }

    await tx`
      INSERT INTO payments (order_id, bank_name, account_name, account_number, qr_code, status)
      VALUES (
        ${orderId},
        'Kasikornbank',
        'Kai Computer Co., Ltd.',
        '123-4-56789-0',
        '/payment-qr.svg',
        'awaiting_transfer'
      )
    `;

    await tx`DELETE FROM cart_items WHERE cart_id = ${finalCartId}`;
    await tx`UPDATE carts SET updated_at = NOW() WHERE id = ${finalCartId}`;

    return orderId;
  });
}

export async function getOrderById(orderId: number) {
  const sql = await getDb();
  const orderRows = await sql<Order[]>`SELECT * FROM orders WHERE id = ${orderId} LIMIT 1`;
  const itemRows = await sql<OrderItem[]>`
    SELECT * FROM order_items
    WHERE order_id = ${orderId}
    ORDER BY id ASC
  `;
  const paymentRows = await sql<Payment[]>`
    SELECT * FROM payments
    WHERE order_id = ${orderId}
    LIMIT 1
  `;

  return {
    order: orderRows[0] ? normalizeOrder(orderRows[0]) : undefined,
    items: itemRows.map(normalizeOrderItem),
    payment: paymentRows[0] ? normalizePayment(paymentRows[0]) : undefined
  };
}

export async function submitPayment(orderId: number, transferReference: string, slipUrl: string) {
  const sql = await getDb();

  await sql`
    UPDATE payments
    SET
      transfer_reference = ${transferReference},
      slip_url = ${slipUrl},
      status = 'pending_review',
      updated_at = NOW()
    WHERE order_id = ${orderId}
  `;

  await sql`
    UPDATE orders
    SET status = 'payment_under_review'
    WHERE id = ${orderId}
  `;
}

export async function getDashboardData(): Promise<DashboardData> {
  const sql = await getDb();
  const products = await getAllProducts();
  const rows = await sql<Array<Order & { item_count: number }>>`
    SELECT
      o.*,
      COALESCE(SUM(oi.quantity), 0)::int AS item_count
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `;

  const orders = rows.map((row) => ({
    ...normalizeOrder(row),
    item_count: Number(row.item_count)
  }));

  return { products, orders };
}

type ProductInput = Omit<Product, "id" | "featured"> & { featured?: number };

export async function createProduct(input: ProductInput) {
  const sql = await getDb();

  await sql`
    INSERT INTO products (slug, name, category, description, price, stock, image, featured)
    VALUES (
      ${input.slug},
      ${input.name},
      ${input.category},
      ${input.description},
      ${input.price},
      ${input.stock},
      ${input.image},
      ${input.featured ?? 0}
    )
  `;
}

export async function updateProduct(id: number, input: ProductInput) {
  const sql = await getDb();

  await sql`
    UPDATE products
    SET
      slug = ${input.slug},
      name = ${input.name},
      category = ${input.category},
      description = ${input.description},
      price = ${input.price},
      stock = ${input.stock},
      image = ${input.image},
      featured = ${input.featured ?? 0}
    WHERE id = ${id}
  `;
}

export async function deleteProduct(id: number) {
  const sql = await getDb();
  await sql`DELETE FROM products WHERE id = ${id}`;
}

export async function updateOrderStatus(orderId: number, status: OrderStatus) {
  const sql = await getDb();

  await sql`UPDATE orders SET status = ${status} WHERE id = ${orderId}`;

  if (status === "paid") {
    await sql`
      UPDATE payments
      SET status = 'verified', updated_at = NOW()
      WHERE order_id = ${orderId}
    `;
  }
}

export async function initializeOnly() {
  await getDb();
}
