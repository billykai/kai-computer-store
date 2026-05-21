import { cookies } from "next/headers";

const CART_COOKIE_NAME = "kai_cart_id";

export async function getCartCookie() {
  return cookies().get(CART_COOKIE_NAME)?.value;
}

export async function setCartCookie(cartId: string) {
  cookies().set(CART_COOKIE_NAME, cartId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}
