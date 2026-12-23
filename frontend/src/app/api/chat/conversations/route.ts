
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

async function parseResponse(response: Response) {
  return response.json().catch(() => ({
    detail: "پاسخ نامعتبر از سرور دریافت شد.",
  }));
}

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

async function proxyRequest(
  request: NextRequest,
  method: "GET" | "POST"
) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;
    const refreshToken = request.cookies.get("refresh_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای استفاده از گفتگو ابتدا وارد شوید." },
        { status: 401 }
      );
    }

    // دریافت فهرست کارکنان با ?staff=1
    const isStaffRequest =
      method === "GET" &&
      request.nextUrl.searchParams.get("staff") === "1";

    const backendPath = isStaffRequest
      ? "/api/chat/conversations/staff/"
      : "/api/chat/conversations/";

    let body: Record<string, unknown> | undefined;

    if (method === "POST") {
      const input = await request.json();

      body = {
        conversation_type: input.conversation_type,
        title: input.title ?? "",
        participants: input.participants,
      };
    }

    const sendRequest = (token: string) =>
      fetch(`${BACKEND_URL}${backendPath}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(method === "POST"
            ? { "Content-Type": "application/json" }
            : {}),
        },
        ...(method === "POST"
          ? { body: JSON.stringify(body) }
          : {}),
        cache: "no-store",
      });

    let backendResponse = await sendRequest(accessToken);

    // تمدید توکن در صورت انقضا
    if (backendResponse.status === 401 && refreshToken) {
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

      const refreshData = await parseResponse(refreshResponse);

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

      const newAccessToken: string = refreshData.access;

      // ارسال مجدد درخواست با توکن جدید
      backendResponse = await sendRequest(newAccessToken);

      const data = await parseResponse(backendResponse);

      const response = NextResponse.json(data, {
        status: backendResponse.status,
      });

      if (
        !backendResponse.ok &&
        backendResponse.status === 401
      ) {
        return clearAuthCookies(response);
      }

      response.cookies.set(
        "access_token",
        newAccessToken,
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
    }

    const data = await parseResponse(backendResponse);

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("خطا در ارتباط با گفتگوها:", error);

    return NextResponse.json(
      { detail: "ارتباط با سرور برقرار نشد." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return proxyRequest(request, "GET");
}

export async function POST(request: NextRequest) {
  return proxyRequest(request, "POST");
}
