'use client';
import { notFound } from 'next/navigation';
import { CheckoutForm } from '@/components/checkout-form';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { CarWithId } from '@/lib/types';

type CheckoutPageProps = {
  params: { carId: string };
};

export default function CheckoutPage({ params }: CheckoutPageProps) {
  const firestore = useFirestore();
  const carRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'cars', params.carId);
  }, [firestore, params.carId]);

  const { data: car, isLoading } = useDoc<CarWithId>(carRef);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-4xl font-bold font-headline">Loading Checkout...</h1>
      </div>
    );
  }

  if (!car) {
    notFound();
  }

  return <CheckoutForm car={car} />;
}
