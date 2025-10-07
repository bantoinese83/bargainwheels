'use client';

import { useState, useEffect } from 'react';
import { ListCarForm, carFormSchema } from '@/components/list-car-form';
import { ListingImprovementAssistant } from '@/components/listing-improvement-assistant';
import type { ImproveCarListingInput } from '@/ai/flows/improve-car-listing';
import { useUser, useFirestore, addDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from '@/hooks/use-toast';
import { collection, serverTimestamp } from 'firebase/firestore';

export default function ListCarPage() {
  const [formData, setFormData] = useState<ImproveCarListingInput | null>(null);
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof carFormSchema>>({
    resolver: zodResolver(carFormSchema),
    mode: 'onChange',
     defaultValues: {
      make: 'Honda',
      model: 'Civic',
      year: 2005,
      price: 950,
      mileage: 150000,
      color: 'Silver',
      transmission: 'automatic',
      fuelType: 'gasoline',
      VIN: '',
      description: 'A reliable and fuel-efficient sedan. Well-maintained with regular oil changes. Some minor cosmetic scratches on the rear bumper but runs great. Perfect for a first car or a city commuter.',
      imageUrls: [{ value: 'https://picsum.photos/seed/car1/800/600' }],
      features: ['Air Conditioning', 'Power Windows'],
    },
  });

  useEffect(() => {
    const subscription = form.watch((values) => {
        const parsed = carFormSchema.safeParse(values);
        if (parsed.success) {
            const { features, imageUrls, ...rest } = parsed.data;
            setFormData({ ...rest, imageUrls: imageUrls.map(img => img.value) });
        } else {
            setFormData(null);
        }
    });
    // Set initial form data
     const initialValues = form.getValues();
     const parsedInitial = carFormSchema.safeParse(initialValues);
     if(parsedInitial.success) {
        const { features, imageUrls, ...rest } = parsedInitial.data;
        setFormData({ ...rest, imageUrls: imageUrls.map(img => img.value) });
     }


    return () => subscription.unsubscribe();
  }, [form, setFormData]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth?redirect=/list-car');
    }
  }, [user, isUserLoading, router]);
  
  const carsCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'cars');
  }, [firestore]);


  const onSubmit = async (values: z.infer<typeof carFormSchema>) => {
    if (!firestore || !user || !carsCollectionRef) return;
    
    const carData = {
        ...values,
        imageUrls: values.imageUrls.map(img => img.value),
        ownerId: user.uid,
        status: 'available' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    const newCarRef = await addDocumentNonBlocking(carsCollectionRef, carData);
    
    if (newCarRef) {
      const userCarCollectionRef = collection(firestore, `users/${user.uid}/cars`);
      await addDocumentNonBlocking(userCarCollectionRef, { ...carData, id: newCarRef.id });
    }

    toast({
      title: 'Listing Submitted!',
      description: 'Your car is now live on BargainWheels.',
    });
    router.push('/dashboard/listings');
  }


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
          <ListCarForm form={form} onSubmit={onSubmit} />
        </div>
        <div className="lg:col-span-1">
          <ListingImprovementAssistant formData={formData} onApplySuggestion={(description) => form.setValue('description', description, { shouldValidate: true, shouldDirty: true })} />
        </div>
      </div>
    </div>
  );
}
