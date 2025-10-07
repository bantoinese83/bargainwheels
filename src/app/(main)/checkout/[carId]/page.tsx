'use client';
import { notFound } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { CarWithId } from '@/lib/types';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const CheckoutForm = dynamic(() => import('@/components/checkout-form').then(mod => mod.CheckoutForm), {
  ssr: false,
  loading: () => <CheckoutFormSkeleton />,
});

const CheckoutFormSkeleton = () => (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-10">
        <Skeleton className="h-10 w-3/4 mx-auto" />
        <Skeleton className="h-5 w-1/2 mx-auto mt-2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <Skeleton className="h-8 w-1/2 mb-4" />
          <Skeleton className="h-56 w-full" />
        </div>
        <div>
          <Skeleton className="h-8 w-1/2 mb-4" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    </div>
);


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
    return <CheckoutFormSkeleton />;
  }

  if (!car) {
    notFound();
  }

  return <CheckoutForm car={car} />;
}
