
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function clearAuthCookies(response: NextResponse) {
  response.cookies.set("access_token", "", {
    ...cookieOptions,
    maxAge: 0,
  });

  response.cookies.set("refresh_token", "", {
    ...cookieOptions,
    maxAge: 0,
  });

  return response;
}

export async function GET(request: NextRequest) {
  try {
    let accessToken = request.cookies.get("access_token")?.value;
    const refreshToken = request.cookies.get("refresh_token")?.value;

    // مرحله اول: بررسی Access Token فعلی
    if (accessToken) {
      const userResponse = await fetch(
        `${BACKEND_URL}/api/accounts/me/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        }
      );

      if (userResponse.ok) {
        const data = await userResponse.json();
        return NextResponse.json(data);
      }

      // اگر خطا غیر از احراز هویت بود، همان خطا برگردانده شود
      if (userResponse.status !== 401) {
        const data = await userResponse.json();

        return NextResponse.json(data, {
          status: userResponse.status,
        });
      }
    }

    // مرحله دوم: اگر Refresh Token وجود ندارد
    if (!refreshToken) {
      return clearAuthCookies(
        NextResponse.json(
          { detail: "لطفاً وارد حساب کاربری شوید." },
          { status: 401 }
        )
      );
    }

    // مرحله سوم: دریافت Access Token جدید
    const refreshResponse = await fetch(
      `${BACKEND_URL}/api/accounts/token/refresh/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh: refreshToken,
        }),
        cache: "no-store",
      }
    );

    const refreshData: {
      access?: string;
      refresh?: string;
    } = await refreshResponse.json();

    // بررسی اعتبار پاسخ و وجود Access Token
    if (
      !refreshResponse.ok ||
      typeof refreshData.access !== "string" ||
      !refreshData.access
    ) {
      return clearAuthCookies(
        NextResponse.json(
          {
            detail: "نشست شما منقضی شده است. دوباره وارد شوید.",
          },
          { status: 401 }
        )
      );
    }

    // حالا TypeScript مطمئن است access یک رشته معتبر است
    accessToken = refreshData.access;

    // مرحله چهارم: بررسی مجدد حساب با توکن جدید
    const userResponse = await fetch(
      `${BACKEND_URL}/api/accounts/me/`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    const userData = await userResponse.json();

    const response = NextResponse.json(userData, {
      status: userResponse.status,
    });

    if (!userResponse.ok) {
      return clearAuthCookies(response);
    }

    // مرحله پنجم: ذخیره توکن جدید در کوکی
    response.cookies.set(
      "access_token",
      accessToken,
      cookieOptions
    );

    if (
      typeof refreshData.refresh === "string" &&
      refreshData.refresh.length > 0
    ) {
      response.cookies.set(
        "refresh_token",
        refreshData.refresh,
        cookieOptions
      );
    }

    return response;
  } catch (error) {
    console.error("خطا در بررسی حساب کاربری:", error);

    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}
