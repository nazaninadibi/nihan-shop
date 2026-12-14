
"use client";

import CheckoutHeader from "@/app/components/checkout/CheckoutHeader";
import CheckoutAlerts from "@/app/components/checkout/CheckoutAlerts";
import SavedAddresses from "@/app/components/checkout/SavedAddresses";
import AddressForm from "@/app/components/checkout/AddressForm";
import AddressMapLoader from "@/app/components/checkout/AddressMapLoader";
import OrderConfirmation from "@/app/components/checkout/OrderConfirmation";
import OrderPayment from "@/app/components/checkout/OrderPayment";

import { useAddresses } from "@/hooks/checkout/useAddresses";
import { useCheckout } from "@/hooks/checkout/useCheckout";

export default function CheckoutPage() {
  const {
    addresses,
    selectedAddress,
    setSelectedAddress,
    form,
    setForm,
    loading,
    saving,
    deletingAddress,
    error: addressError,
    setError: setAddressError,
    success: addressSuccess,
    setSuccess: setAddressSuccess,
    handleChange,
    handleAddAddress,
    handleDeleteAddress,
  } = useAddresses();

  const {
    creatingOrder,
    startingPayment,
    processingPayment,
    createdOrder,
    paymentStarted,
    paymentResult,
    paymentFailed,
    error: checkoutError,
    setError: setCheckoutError,
    success: checkoutSuccess,
    setSuccess: setCheckoutSuccess,
    handleCreateOrder,
    handleStartPayment,
    handleMockPayment,
    handleRetryPayment,
  } = useCheckout();

  const selectedAddressData =
    addresses.find((address) => address.id === selectedAddress) ?? null;

  const error = addressError || checkoutError;
  const success = addressSuccess || checkoutSuccess;

  function handleMapPosition(position: {
    lat: number;
    lng: number;
  }) {
    setForm((current) => ({
      ...current,
      latitude: position.lat,
      longitude: position.lng,
    }));

    setAddressError("");
    setCheckoutError("");
    setAddressSuccess("موقعیت آدرس روی نقشه انتخاب شد.");
    setCheckoutSuccess("");
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f2eb] px-4 py-8 text-[#30352b] sm:px-8 sm:py-12"
    >
      <div className="mx-auto max-w-[1050px]">
        <CheckoutHeader />

        <CheckoutAlerts error={error} success={success} />

        {!createdOrder && (
          <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
              <SavedAddresses
                addresses={addresses}
                selectedAddress={selectedAddress}
                loading={loading}
                deletingAddress={deletingAddress}
                onSelectAddress={setSelectedAddress}
                onDeleteAddress={handleDeleteAddress}
              />

              <AddressMapLoader
                selectedPosition={
                  form.latitude !== null && form.longitude !== null
                    ? {
                        lat: form.latitude,
                        lng: form.longitude,
                      }
                    : null
                }
                onSelectPosition={handleMapPosition}
              />
            </div>

            <AddressForm
              form={form}
              saving={saving}
              onChange={handleChange}
              onSubmit={handleAddAddress}
            />

            <OrderConfirmation
              selectedAddress={selectedAddress}
              selectedAddressData={selectedAddressData}
              creatingOrder={creatingOrder}
              loading={loading}
              addressesCount={addresses.length}
              onCreateOrder={() => {
                void handleCreateOrder(selectedAddress);
              }}
            />
          </div>
        )}

        {createdOrder && (
          <OrderPayment
            order={createdOrder}
            startingPayment={startingPayment}
            processingPayment={processingPayment}
            paymentStarted={paymentStarted}
            paymentResult={paymentResult}
            paymentFailed={paymentFailed}
            onStartPayment={handleStartPayment}
            onMockPayment={handleMockPayment}
            onRetryPayment={handleRetryPayment}
          />
        )}
      </div>
    </main>
  );
}
