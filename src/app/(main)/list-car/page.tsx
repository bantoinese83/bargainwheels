'use client';

import { useState, useEffect } from 'react';
import { ListCarForm } from '@/components/list-car-form';
import { ListingImprovementAssistant } from '@/components/listing-improvement-assistant';
import type { ImproveCarListingInput } from '@/ai/flows/improve-car-listing';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function ListCarPage() {
  const [formData, setFormData] = useState<ImproveCarListingInput | null>(null);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth?redirect=/list-car');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold mb-2">List Your Car</h1>
        <p className="text-muted-foreground md:text-lg">
          Fill out the details below to put your car on the market.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ListCarForm setFormData={setFormData} />
        </div>
        <div className="lg:col-span-1">
          <ListingImprovementAssistant formData={formData} />
        </div>
      </div>
    </div>
  );
}
