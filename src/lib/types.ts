import { FieldValue } from "firebase/firestore";

export type UserProfile = {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  createdAt: FieldValue | string;
  updatedAt: FieldValue | string;
  isSeller: boolean;
};

export type Car = {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  description: string;
  imageUrls: string[];
  ownerId: string;
  status: 'available' | 'sold' | 'pending';
  mileage: number;
  color: string;
  transmission: 'automatic' | 'manual';
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid';
  VIN: string;
  createdAt: FieldValue | string;
  updatedAt: FieldValue | string;
  features?: string[];
  buyerId?: string;
};

export type Transaction = {
  id: string;
  carId: string;
  buyerId: string;
  sellerId: string;
  transactionDate: FieldValue | string;
  amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentIntentId?: string;
};

export type Review = {
  id: string;
  carId: string;
  reviewerId: string;
  rating: number;
  comment: string;
  createdAt: FieldValue | string;
};

export type CarWithId = Car & { id: string };
export type ReviewWithId = Review & { id: string };
export type UserProfileWithId = UserProfile & { id: string };
export type TransactionWithId = Transaction & { id: string };
