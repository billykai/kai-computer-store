import { NextResponse } from "next/server";

import { getCartCookie, setCartCookie } from "@/lib/cart-cookie";
import { addToCart, getCartSummary, removeCartItem, updateCartItem } from "@/lib/db";

export async function GET() {
  const cartId = await getCartCookie();
  const cart = await getCartSummary(cartId);
  await setCartCookie(cart.cartId);
  return NextResponse.json(cart);
}

export async function POST(request: Request) {
  try {
    const cartId = await getCartCookie();
    const { productId, quantity } = await request.json();
    const cart = await addToCart(cartId, Number(productId), Number(quantity ?? 1));
    await setCartCookie(cart.cartId);
    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "เพิ่มสินค้าไม่สำเร็จ" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const cartId = await getCartCookie();
    const { productId, quantity } = await request.json();
    const cart = await updateCartItem(cartId, Number(productId), Number(quantity));
    await setCartCookie(cart.cartId);
    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "อัปเดตตะกร้าไม่สำเร็จ" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const cartId = await getCartCookie();
    const url = new URL(request.url);
    const productId = Number(url.searchParams.get("productId"));
    const cart = await removeCartItem(cartId, productId);
    await setCartCookie(cart.cartId);
    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "ลบสินค้าไม่สำเร็จ" },
      { status: 400 }
    );
  }
}
