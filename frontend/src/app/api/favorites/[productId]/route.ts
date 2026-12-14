
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000";

type RouteContext = {
  params: Promise<{
    productId: string;
  }>;
};

// حذف محصول از علاقه‌مندی‌ها
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const accessToken = request.cookies.get("access_token")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { detail: "برای حذف علاقه‌مندی ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const { productId } = await context.params;

    const response = await fetch(
      `${BACKEND_URL}/api/products/favorites/${productId}/`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (response.status === 204 || response.status === 200) {
      return NextResponse.json({ success: true });
    }

    const data = await response.json().catch(() => null);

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
