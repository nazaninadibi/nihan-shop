
type CheckoutAlertsProps = {
  error: string;
  success: string;
};

export default function CheckoutAlerts({
  error,
  success,
}: CheckoutAlertsProps) {
  return (
    <>
      {error && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-700">
          {success}
        </div>
      )}
    </>
  );
}
