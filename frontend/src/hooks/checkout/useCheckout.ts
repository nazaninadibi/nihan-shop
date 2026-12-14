
"use client";

import { useState } from "react";
import type {
  CreatedOrder,
  PaymentResult,
} from "@/types/checkout";

export function useCheckout() {
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [startingPayment, setStartingPayment] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  const [createdOrder, setCreatedOrder] =
    useState<CreatedOrder | null>(null);

  const [paymentStarted, setPaymentStarted] = useState(false);
  const [paymentResult, setPaymentResult] =
    useState<PaymentResult | null>(null);

  const [paymentFailed, setPaymentFailed] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleCreateOrder(selectedAddress: number | null) {
    if (!selectedAddress) {
      setError("لطفاً ابتدا آدرس تحویل سفارش را انتخاب کنید.");
      return;
    }

    if (creatingOrder || createdOrder) return;

    try {
      setCreatingOrder(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: selectedAddress,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "ثبت سفارش انجام نشد."
        );
      }

      if (!data.id) {
        throw new Error("شماره سفارش از سرور دریافت نشد.");
      }

      setCreatedOrder({
        id: data.id,
        total_price: data.total_price,
        status: data.status,
      });

      setSuccess(
        "سفارش با موفقیت ثبت شد. حالا می‌توانید پرداخت را شروع کنید."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setCreatingOrder(false);
    }
  }

  async function handleStartPayment() {
    if (!createdOrder || startingPayment || paymentStarted) return;

    try {
      setStartingPayment(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/orders/${createdOrder.id}/payments/start`,
        {
          method: "POST",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "شروع پرداخت انجام نشد."
        );
      }

      setPaymentStarted(true);
      setSuccess("درخواست پرداخت با موفقیت ایجاد شد.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "شروع پرداخت انجام نشد."
      );
    } finally {
      setStartingPayment(false);
    }
  }

  async function handleMockPayment(isSuccessful: boolean) {
    if (
      !createdOrder ||
      !paymentStarted ||
      processingPayment ||
      paymentResult
    ) {
      return;
    }

    try {
      setProcessingPayment(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/orders/${createdOrder.id}/payments/mock-complete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            success: isSuccessful,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "پرداخت انجام نشد."
        );
      }

      setPaymentResult(data);

      if (data.payment_status === "successful") {
        setSuccess("پرداخت با موفقیت انجام شد.");

        setCreatedOrder((current) =>
          current ? { ...current, status: "paid" } : current
        );

        window.dispatchEvent(new Event("cart-changed"));
      } else {
        setPaymentFailed(true);
        setError(
          "پرداخت ناموفق بود. سفارش همچنان در انتظار پرداخت است."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setProcessingPayment(false);
    }
  }

    function handleRetryPayment() {
    setPaymentResult(null);
    setPaymentFailed(false);
    setPaymentStarted(false);
    setError("");
    setSuccess("");
    }


  return {
    creatingOrder,
    startingPayment,
    processingPayment,
    createdOrder,
    setCreatedOrder,
    paymentStarted,
    paymentResult,
    paymentFailed,
    error,
    setError,
    success,
    setSuccess,
    handleCreateOrder,
    handleStartPayment,
    handleMockPayment,
    handleRetryPayment,
  };
}
