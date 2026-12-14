
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<"form" | "verify">("form");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function changeMode(newMode: AuthMode) {
    setMode(newMode);
    setStep("form");
    setCode("");
    setMessage("");
    setError("");
  }

  async function handleSendCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/products/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "send-otp",
          purpose: mode === "register" ? "register" : "login",
          email,
          ...(mode === "register"
            ? {
                first_name: firstName,
                last_name: lastName,
              }
            : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "ارسال کد تأیید انجام نشد.");
      }

      setStep("verify");
      setMessage(data.detail || "کد تأیید ارسال شد.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/products/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "verify-otp",
          purpose: mode === "register" ? "register" : "login",
          email,
          code,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "کد تأیید صحیح نیست.");
      }

      setMessage("ورود با موفقیت انجام شد.");

      // اطلاع به هدر برای به‌روزرسانی وضعیت ورود
      window.dispatchEvent(new Event("auth-changed"));

      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#f3eee6] px-5 py-12"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#e5e1d8] bg-white p-8 shadow-sm md:p-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-[0.2em] text-[#243b32]">
            NIHAN
          </h1>

          <p className="mt-3 text-sm text-[#85847d]">
            {step === "verify"
              ? "کد تأیید ارسال‌شده به ایمیلت را وارد کن"
              : mode === "register"
                ? "به خانواده نیهان خوش آمدی"
                : "به حساب کاربری خود وارد شو"}
          </p>
        </div>

        {step === "form" && (
          <>
            <div className="mb-7 flex border-b border-[#e5e1d8]">
              <button
                type="button"
                onClick={() => changeMode("login")}
                className={`flex-1 pb-3 text-sm ${
                  mode === "login"
                    ? "border-b-2 border-[#243b32] font-bold text-[#243b32]"
                    : "text-[#85847d]"
                }`}
              >
                ورود
              </button>

              <button
                type="button"
                onClick={() => changeMode("register")}
                className={`flex-1 pb-3 text-sm ${
                  mode === "register"
                    ? "border-b-2 border-[#243b32] font-bold text-[#243b32]"
                    : "text-[#85847d]"
                }`}
              >
                ثبت‌نام
              </button>
            </div>

            <form onSubmit={handleSendCode} className="space-y-5">
              {mode === "register" && (
                <>
                  <div>
                    <label className="mb-2 block text-sm">نام</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      autoComplete="given-name"
                      className="w-full rounded-lg border border-[#e5e1d8] px-4 py-3 outline-none focus:border-[#243b32]"
                      placeholder="نام خود را وارد کنید"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm">
                      نام خانوادگی
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      autoComplete="family-name"
                      className="w-full rounded-lg border border-[#e5e1d8] px-4 py-3 outline-none focus:border-[#243b32]"
                      placeholder="نام خانوادگی خود را وارد کنید"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-2 block text-sm">ایمیل</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  dir="ltr"
                  className="w-full rounded-lg border border-[#e5e1d8] px-4 py-3 text-left outline-none focus:border-[#243b32]"
                  placeholder="example@email.com"
                />
              </div>

              {error && (
                <p className="text-sm leading-7 text-red-600">{error}</p>
              )}

              {message && (
                <p className="text-sm leading-7 text-green-700">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#243b32] py-3 text-white transition hover:bg-[#304b40] disabled:opacity-50"
              >
                {loading ? "لطفاً صبر کنید..." : "ارسال کد تأیید به ایمیل"}
              </button>
            </form>
          </>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="space-y-5">
            <div className="text-center text-sm text-[#77766e]">
              کد ارسال‌شده برای
              <p dir="ltr" className="mt-2 font-bold text-[#243b32]">
                {email}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm">
                کد تأیید شش‌رقمی
              </label>

              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                autoComplete="one-time-code"
                dir="ltr"
                className="w-full rounded-lg border border-[#e5e1d8] px-4 py-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-[#243b32]"
                placeholder="------"
              />
            </div>

            {error && (
              <p className="text-sm leading-7 text-red-600">{error}</p>
            )}

            {message && (
              <p className="text-sm leading-7 text-green-700">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full rounded-lg bg-[#243b32] py-3 text-white transition hover:bg-[#304b40] disabled:opacity-50"
            >
              {loading ? "در حال بررسی..." : "تأیید کد و ورود"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep("form");
                setCode("");
                setError("");
                setMessage("");
              }}
              className="w-full py-2 text-sm text-[#85847d] transition hover:text-[#243b32]"
            >
              تغییر ایمیل یا بازگشت
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
