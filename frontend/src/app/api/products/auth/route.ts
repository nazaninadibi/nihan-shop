
import { NextRequest, NextResponse } from "next/server";

const DJANGO_API = `${
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
}/api/accounts/`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action;

    if (!["send-otp", "verify-otp"].includes(action)) {
      return NextResponse.json(
        { detail: "درخواست نامعتبر است." },
        { status: 400 }
      );
    }

    const payload = { ...body };
    delete payload.action;

    const response = await fetch(`${DJANGO_API}${action}/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    if (action === "send-otp") {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    if (!data.access || !data.refresh) {
      return NextResponse.json(
        { detail: "توکن ورود از سرور دریافت نشد." },
        { status: 502 }
      );
    }

    const nextResponse = NextResponse.json(
      {
        detail: data.detail,
        user: data.user,
      },
      { status: response.status }
    );

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
    };

    nextResponse.cookies.set(
      "access_token",
      data.access,
      cookieOptions
    );

    nextResponse.cookies.set(
      "refresh_token",
      data.refresh,
      cookieOptions
    );

    return nextResponse;
  } catch {
    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}
