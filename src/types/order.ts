import type { User } from './user';

export interface Address {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  country: string;
  city: string;
  state: string;
  pincode: number;
  mobile: string;
}

export interface Size {
  size: string;
  netWeight: number;
  grossWeight: number;
}

export interface PaymentInfo {
  method: string;
  status: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
}

export interface Product {
  id: string;
  productId: string;
  image: string;
  name: string;
  quantity: number;
  price: number;
  totalPrice: number;
  color: string;
  size: Size;
  _id: string;
}

export interface Order {
  orderId: string;
  _id: string;
  cart: Product[];
  shippingAddress: Address;
  userId: User;
  paymentInfo: PaymentInfo;
  currency: string;
  amount: number;
  subTotal: number;
  tax: number;
  shippingCharge: number;
  status: string;
  shipmentId?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}
