
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

type RouteContext = {
  params: Promise<{
    orderId: string;
  }>;
};

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای پرداخت ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const { orderId } = await context.params;

    const response = await fetch(
      `${BACKEND_URL}/api/orders/${orderId}/payments/start/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("خطا در شروع پرداخت:", error);

    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}
