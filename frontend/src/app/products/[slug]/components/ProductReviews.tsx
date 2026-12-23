
"use client";

import { useCallback, useEffect, useState } from "react";

type Review = {
  id: number;
  user: string;
  rating: number;
  comment: string;
  created_at: string;
};

type ProductReviewsProps = {
  productId: number;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function StarRating({
  value,
  interactive = false,
  onChange,
}: {
  value: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;

        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(star)}
            aria-label={`${star} ستاره`}
            aria-pressed={interactive ? star === value : undefined}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
              interactive
                ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md"
                : "cursor-default"
            } ${
              active
                ? "bg-[#f5efdD] text-[#b18b36] shadow-sm"
                : "bg-[#f5f4ef] text-[#d5d2c8]"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill={active ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <path d="m12 3 2.75 5.58 6.16.9-4.45 4.33 1.05 6.13L12 17.05l-5.51 2.89 1.05-6.13-4.45-4.33 6.16-.9L12 3Z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

export default function ProductReviews({
  productId,
}: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/products/${productId}/reviews/`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "دریافت نظرات ناموفق بود.");
      }

      setReviews(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت نظرات ناموفق بود."
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadReviews();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadReviews]);

  async function submitReview() {
    setError("");
    setMessage("");

    if (rating < 1 || rating > 5) {
      setError("لطفاً امتیاز خود را انتخاب کنید.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `/api/products/${productId}/reviews/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rating,
            comment: comment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.non_field_errors?.[0] ||
            data.rating?.[0] ||
            "ثبت نظر انجام نشد."
        );
      }

      setComment("");
      setRating(5);
      setMessage("نظر شما با موفقیت ثبت شد.");
      await loadReviews();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ثبت نظر انجام نشد."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      : 0;

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-2xl border border-[#e7e5d9] bg-[#f5f5ee] p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7ecdf] text-[#687f45]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-6 w-6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3.5 14.6 9l6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.8L12 3.5Z" />
                </svg>
              </span>
              <div>
                <h3 className="text-base font-extrabold text-[#34382d] sm:text-lg">
                  امتیاز و نظرات خریداران
                </h3>
                <p className="mt-1 text-sm text-[#858579]">
                  دیدگاه مشتریان درباره این محصول
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <span className="text-5xl font-black tabular-nums text-[#34382d]">
                {formatNumber(Number(averageRating.toFixed(1)))}
              </span>
              <div>
                <StarRating value={Math.round(averageRating)} />
                <p className="mt-2 text-sm text-[#858579]">
                  بر اساس {formatNumber(reviews.length)} نظر
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e2e5d9] bg-white/80 px-5 py-4">
            <p className="text-sm font-bold text-[#45483d]">
              مجموع دیدگاه‌ها
            </p>
            <p className="mt-2 text-2xl font-black text-[#687f45]">
              {formatNumber(reviews.length)}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e7e5d9] bg-white p-5 sm:p-7">
        <div className="mb-6">
          <h3 className="text-lg font-extrabold text-[#34382d]">
            ثبت نظر درباره محصول
          </h3>
          <p className="mt-2 text-sm leading-7 text-[#858579]">
            از کیفیت، جنس و تجربه استفاده از این محصول برای ما بنویس.
          </p>
        </div>

        <div className="rounded-2xl bg-[#f7f6f1] p-4 sm:p-5">
          <p className="mb-4 text-sm font-bold text-[#45483d]">
            امتیاز شما به این محصول
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <StarRating
              value={rating}
              interactive
              onChange={setRating}
            />
            <span className="rounded-full bg-[#e9eee1] px-4 py-2 text-sm font-bold text-[#687f45]">
              {formatNumber(rating)} از ۵
            </span>
          </div>
        </div>

        <div className="mt-6">
          <label
            htmlFor="product-review-comment"
            className="mb-3 block text-sm font-bold text-[#45483d]"
          >
            متن نظر شما
          </label>

          <textarea
            id="product-review-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="تجربه خودت از این محصول رو بنویس..."
            rows={5}
            className="w-full resize-y rounded-xl border border-[#e5e2d8] bg-[#fdfdfa] p-4 text-base leading-8 text-[#34382d] outline-none transition placeholder:text-sm placeholder:text-[#aaa99e] focus:border-[#899970] focus:bg-white focus:ring-4 focus:ring-[#687f45]/10"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-7 text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-[#dce6d2] bg-[#f0f5eb] px-4 py-3 text-sm leading-7 text-[#526a45]"
          >
            {message}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-[#929184]">
            لطفاً دیدگاه خود را محترمانه و مرتبط با محصول بنویس.
          </p>

          <button
            type="button"
            onClick={submitReview}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#687f45] px-8 py-4 text-base font-bold text-white shadow-[0_4px_12px_rgba(104,127,69,0.18)] transition hover:bg-[#566b38] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                در حال ثبت نظر...
              </>
            ) : (
              "ثبت نظر"
            )}
          </button>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-[#34382d]">
              دیدگاه مشتریان
            </h3>
            <p className="mt-2 text-sm text-[#929184]">
              تجربه کاربران از این محصول
            </p>
          </div>

          <span className="rounded-full border border-[#e5e5d9] bg-[#f5f5ee] px-4 py-2 text-sm font-bold text-[#687f45]">
            {formatNumber(reviews.length)} نظر
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e7e5d9] bg-white p-8 text-center">
            <span className="mx-auto block h-7 w-7 animate-spin rounded-full border-2 border-[#dfe5d6] border-t-[#687f45]" />
            <p className="mt-4 text-sm text-[#929184]">
              در حال دریافت نظرات...
            </p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dcded2] bg-[#f8f8f3] px-5 py-12 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e9eee1] text-[#687f45]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              </svg>
            </span>
            <p className="mt-5 text-base font-bold text-[#45483d]">
              هنوز نظری ثبت نشده است
            </p>
            <p className="mt-2 text-sm text-[#929184]">
              اولین نفری باش که تجربه‌ات را درباره این محصول می‌نویسی.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-[#e7e5d9] bg-white p-5 transition hover:border-[#d3dac8] sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf0e7] text-base font-black text-[#687f45]">
                      {(review.user || "ک").trim().charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-[#34382d]">
                        {review.user}
                      </p>
                      <p className="mt-1 text-xs text-[#99988d]">
                        {new Date(review.created_at).toLocaleDateString(
                          "fa-IR"
                        )}
                      </p>
                    </div>
                  </div>

                  <StarRating value={review.rating} />
                </div>

                {review.comment && (
                  <p className="mt-5 border-t border-[#f0eee7] pt-4 text-base leading-8 text-[#66685d]">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
