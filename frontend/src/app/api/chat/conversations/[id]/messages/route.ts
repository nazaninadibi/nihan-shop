
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const response = await fetch(
      `${BACKEND_URL}/api/chat/conversations/${id}/messages/`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("خطا در دریافت پیام‌ها:", error);

    return NextResponse.json(
      { detail: "دریافت پیام‌ها انجام نشد." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    if (
      typeof body.content !== "string" ||
      !body.content.trim()
    ) {
      return NextResponse.json(
        { detail: "متن پیام نمی‌تواند خالی باشد." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${BACKEND_URL}/api/chat/conversations/${id}/messages/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          content: body.content.trim(),
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("خطا در ارسال پیام:", error);

    return NextResponse.json(
      { detail: "ارسال پیام انجام نشد." },
      { status: 500 }
    );
  }
}
