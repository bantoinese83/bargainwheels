
import { notFound } from 'next/navigation';
import { CARS } from '@/lib/mock-data';
import { CheckoutForm } from '@/components/checkout-form';
import type { Car } from '@/lib/types';

type CheckoutPageProps = {
  params: { carId: string };
};

export default function CheckoutPage({ params }: CheckoutPageProps) {
  const car = CARS.find((c) => c.id === params.carId);

  if (!car) {
    notFound();
  }

  return <CheckoutForm car={car} />;
}
