
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

// دریافت سبد خرید
export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای مشاهده سبد خرید ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const response = await fetch(`${BACKEND_URL}/api/cart/`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}

// افزودن محصول به سبد خرید
export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای افزودن محصول ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(`${BACKEND_URL}/api/cart/add/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        product: body.product,
        variant: body.variant ?? null,
        quantity: body.quantity ?? 1,
      }),
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}
