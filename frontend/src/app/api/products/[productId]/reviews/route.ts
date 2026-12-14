
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

type RouteContext = {
  params: Promise<{
    productId: string;
  }>;
};

// دریافت نظرات یک محصول
export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { productId } = await context.params;

    const response = await fetch(
      `${BACKEND_URL}/api/products/${productId}/reviews/`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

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

// ثبت نظر جدید
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای ثبت نظر ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const { productId } = await context.params;
    const body = await request.json();

    const response = await fetch(
      `${BACKEND_URL}/api/products/${productId}/reviews/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          rating: body.rating,
          comment: body.comment || "",
        }),
        cache: "no-store",
      }
    );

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
