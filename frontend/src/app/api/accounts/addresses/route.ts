
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای مشاهده آدرس‌ها ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${BACKEND_URL}/api/accounts/addresses/`,
      {
        method: "GET",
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
    console.error("خطا در دریافت آدرس‌ها:", error);

    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای ثبت آدرس ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      `${BACKEND_URL}/api/accounts/addresses/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: body.title,
          province: body.province,
          city: body.city,
          address: body.address,
          postal_code: body.postal_code,
          phone: body.phone,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("خطا در ثبت آدرس:", error);

    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}
