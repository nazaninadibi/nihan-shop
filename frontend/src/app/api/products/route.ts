
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const backendUrl =
      process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

    const searchParams = request.nextUrl.searchParams.toString();
    const queryString = searchParams ? `?${searchParams}` : "";

    const response = await fetch(
      `${backendUrl}/api/products/${queryString}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "دریافت محصولات از سرور با خطا مواجه شد." },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      {
        error:
          "ارتباط با بک‌اند برقرار نشد. مطمئن شو سرور Django روشن است.",
      },
      { status: 500 }
    );
  }
}
