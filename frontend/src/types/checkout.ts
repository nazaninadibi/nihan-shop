
export type Address = {
  id: number;
  title: string;
  province: string;
  city: string;
  address: string;
  postal_code: string;
  phone: string;
  latitude?: number | null;
  longitude?: number | null;
};

export type CreatedOrder = {
  id: number;
  total_price: string | number;
  status: string;
};

export type PaymentResult = {
  message?: string;
  payment_status?: string;
  order_status?: string;
  transaction_id?: string;
};

export type AddressFormData = {
  title: string;
  province: string;
  city: string;
  address: string;
  postal_code: string;
  phone: string;
  latitude: number | null;
  longitude: number | null;
};

export const emptyAddress: AddressFormData = {
  title: "",
  province: "",
  city: "",
  address: "",
  postal_code: "",
  phone: "",
  latitude: null,
  longitude: null,
};
