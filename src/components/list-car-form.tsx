'use client';

import { useForm, useFormContext, useFieldArray } from 'react-hook-form';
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
import type { UseFormReturn } from 'react-hook-form';
import { PlusCircle, Trash2, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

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
  imageUrls: z.array(z.object({ value: z.string().url('Please enter a valid URL.') })).min(1, "Please add at least one image URL."),
  features: z.array(z.string()).optional(),
});

type ListCarFormProps = {
  form: UseFormReturn<z.infer<typeof carFormSchema>>;
  onSubmit: (values: z.infer<typeof carFormSchema>) => void;
};

const FormFields = () => {
    const { control, watch } = useFormContext<z.infer<typeof carFormSchema>>();
    const { fields, append, remove } = useFieldArray({
      control,
      name: "imageUrls"
    });
    const watchedImageUrls = watch('imageUrls');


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
        
        <div className="space-y-4">
            <FormLabel>Images</FormLabel>
            <FormDescription>Add at least one public image URL for your car.</FormDescription>
            {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-4">
                     <div className="w-24 h-16 bg-muted rounded-md flex-shrink-0 overflow-hidden flex items-center justify-center">
                        {watchedImageUrls?.[index]?.value && z.string().url().safeParse(watchedImageUrls[index].value).success ? (
                            <Image src={watchedImageUrls[index].value} alt={`Preview ${index}`} width={96} height={64} className="object-cover w-full h-full" />
                        ) : (
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                        )}
                    </div>
                    <div className="flex-grow">
                        <FormField
                            control={control}
                            name={`imageUrls.${index}.value`}
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex gap-2">
                                         <FormControl>
                                            <Input placeholder="https://example.com/image.jpg" {...field} />
                                        </FormControl>
                                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Remove image</span>
                                        </Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>
            ))}
            <Button
                type="button"
                variant="outline"
                onClick={() => append({ value: "" })}
            >
                <PlusCircle className="mr-2" />
                Add Image URL
            </Button>
            <FormMessage>
                {control.getFieldState('imageUrls').error?.root?.message}
            </FormMessage>
        </div>
        </div>
    )
}


export function ListCarForm({ form, onSubmit }: ListCarFormProps) {
  const { formState } = form;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormFields />
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline">Preview Listing</Button>
          <Button type="submit" disabled={!formState.isValid || formState.isSubmitting}>
            {formState.isSubmitting ? 'Submitting...' : 'Submit Listing'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
