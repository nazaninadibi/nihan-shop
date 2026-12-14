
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
    const body = await request.json();

    if (typeof body.success !== "boolean") {
      return NextResponse.json(
        { detail: "وضعیت پرداخت معتبر نیست." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${BACKEND_URL}/api/orders/${orderId}/payments/mock-complete/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          success: body.success,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("خطا در تکمیل پرداخت آزمایشی:", error);

    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}
