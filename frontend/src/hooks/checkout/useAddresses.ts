
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  emptyAddress,
  type Address,
  type AddressFormData,
} from "@/types/checkout";

export function useAddresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [form, setForm] = useState<AddressFormData>(emptyAddress);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingAddress, setDeletingAddress] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAddresses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/accounts/addresses", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "دریافت آدرس‌ها با خطا مواجه شد."
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("پاسخ دریافتی از سرور معتبر نیست.");
      }

      setAddresses(data);

      if (data.length > 0) {
        setSelectedAddress(data[0].id);
      } else {
        setSelectedAddress(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAddresses();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadAddresses]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleAddAddress(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/accounts/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" && data !== null
            ? Object.values(data).flat().map(String).join(" ")
            : "ثبت آدرس انجام نشد.";

        throw new Error(message || "ثبت آدرس انجام نشد.");
      }

      setAddresses((current) => [...current, data]);
      setSelectedAddress(data.id);
      setForm(emptyAddress);
      setSuccess("آدرس با موفقیت ثبت شد.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ثبت آدرس انجام نشد."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAddress(addressId: number) {
    const confirmed = window.confirm(
      "از حذف این آدرس مطمئن هستید؟"
    );

    if (!confirmed) return;

    try {
      setDeletingAddress(addressId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/accounts/addresses/${addressId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.detail || "حذف آدرس انجام نشد.");
      }

      const remaining = addresses.filter(
        (address) => address.id !== addressId
      );

      setAddresses(remaining);

      if (selectedAddress === addressId) {
        setSelectedAddress(
          remaining.length > 0 ? remaining[0].id : null
        );
      }

      setSuccess("آدرس با موفقیت حذف شد.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حذف آدرس انجام نشد."
      );
    } finally {
      setDeletingAddress(null);
    }
  }

  return {
    addresses,
    setAddresses,
    selectedAddress,
    setSelectedAddress,
    form,
    setForm,
    loading,
    saving,
    deletingAddress,
    error,
    setError,
    success,
    setSuccess,
    loadAddresses,
    handleChange,
    handleAddAddress,
    handleDeleteAddress,
  };
}
