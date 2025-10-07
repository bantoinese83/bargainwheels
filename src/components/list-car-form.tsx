'use client';

import { useForm, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import type { Dispatch, SetStateAction, FC } from 'react';
import type { ImproveCarListingInput } from '@/ai/flows/improve-car-listing';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

export const carFormSchema = z.object({
  make: z.string().min(2, 'Make is required.'),
  model: z.string().min(1, 'Model is required.'),
  year: z.coerce
    .number()
    .min(1900, 'Year must be after 1900.')
    .max(new Date().getFullYear() + 1, 'Year cannot be in the future.'),
  price: z.coerce.number().max(999.99, 'Price must be under $999.99.'),
  mileage: z.coerce.number().min(0, 'Mileage cannot be negative.'),
  color: z.string().min(2, 'Color is required.'),
  transmission: z.enum(['automatic', 'manual']),
  fuelType: z.enum(['gasoline', 'diesel', 'electric', 'hybrid']),
  VIN: z.string().length(17, 'VIN must be 17 characters.').optional().or(z.literal('')),
  description: z.string().min(20, 'Description must be at least 20 characters.'),
  imageUrls: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
});

type ListCarFormProps = {
  setFormData: Dispatch<SetStateAction<ImproveCarListingInput | null>>;
};

const FormFields: FC = () => {
    const { control, getValues, formState, trigger } = useFormContext<z.infer<typeof carFormSchema>>();

    useEffect(() => {
        const subscription = formState.isValid;
        if(subscription) {
            trigger();
        }
    }, [formState.isValid, trigger]);

    return (
        <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={control}
            name="make"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Make</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Honda" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Civic" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <FormField
            control={control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 2005" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="e.g., 999.99" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={control}
            name="mileage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mileage</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 150000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={control}
            name="color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Color</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Silver" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="transmission"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transmission</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select transmission" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="automatic">Automatic</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="fuelType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fuel Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select fuel type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="gasoline">Gasoline</SelectItem>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="electric">Electric</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
            control={control}
            name="VIN"
            render={({ field }) => (
              <FormItem>
                <FormLabel>VIN (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="17-character Vehicle Identification Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell us about your car. Mention its features, condition, and any recent maintenance."
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div>
            <FormLabel>Images</FormLabel>
            <div className="mt-2 p-6 border-2 border-dashed rounded-lg text-center">
                <p className="text-muted-foreground">Image upload functionality coming soon.</p>
            </div>
        </div>
        </div>
    )
}


export function ListCarForm({ setFormData }: ListCarFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const router = useRouter();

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
      imageUrls: ['https://picsum.photos/seed/car1/800/600'],
      features: ['Air Conditioning', 'Power Windows'],
    },
  });

  useEffect(() => {
    const subscription = form.watch((values) => {
        const parsed = carFormSchema.safeParse(values);
        if (parsed.success) {
            const { features, ...rest } = parsed.data;
            setFormData({ ...rest, imageUrls: rest.imageUrls || [] });
        } else {
            setFormData(null);
        }
    });
    return () => subscription.unsubscribe();
  }, [form.watch, setFormData]);

  async function onSubmit(values: z.infer<typeof carFormSchema>) {
    if (!firestore || !user) return;
    
    const carData = {
        ...values,
        ownerId: user.uid,
        status: 'available' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    const carsCollection = collection(firestore, 'cars');
    await addDocumentNonBlocking(carsCollection, carData);

    const userCollection = collection(firestore, `users/${user.uid}/cars`);
    await addDocumentNonBlocking(userCollection, carData);

    toast({
      title: 'Listing Submitted!',
      description: 'Your car is now live on BargainWheels.',
    });
    router.push('/dashboard/listings');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormFields />
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline">Preview Listing</Button>
          <Button type="submit" disabled={!form.formState.isValid}>Submit Listing</Button>
        </div>
      </form>
    </Form>
  );
}
