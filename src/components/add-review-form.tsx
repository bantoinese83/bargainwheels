'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const reviewSchema = z.object({
  rating: z.number().min(1, 'Rating is required').max(5),
  comment: z.string().min(10, 'Comment must be at least 10 characters long.'),
});

type AddReviewFormProps = {
  carId: string;
};

export function AddReviewForm({ carId }: AddReviewFormProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [hoveredRating, setHoveredRating] = useState(0);

  const form = useForm<z.infer<typeof reviewSchema>>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: '',
    },
  });
  
  const currentRating = form.watch('rating');

  const onSubmit = (values: z.infer<typeof reviewSchema>) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to leave a review.',
      });
      return;
    }

    const reviewData = {
      ...values,
      carId,
      reviewerId: user.uid,
      createdAt: serverTimestamp(),
    };
    
    const reviewsCollection = collection(firestore, `cars/${carId}/reviews`);
    addDocumentNonBlocking(reviewsCollection, reviewData);

    toast({
      title: 'Review Submitted',
      description: 'Thank you for your feedback!',
    });
    form.reset();
  };

  if (!user) {
    return (
        <div>
            <h3 className="text-lg font-semibold mb-2">Leave a Review</h3>
            <p className="text-sm text-muted-foreground">You must be logged in to leave a review.</p>
        </div>
    );
  }

  return (
    <div>
        <h3 className="text-lg font-semibold mb-4">Leave a Review</h3>
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
            control={form.control}
            name="rating"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Rating</FormLabel>
                <FormControl>
                    <div className="flex items-center gap-1" onMouseLeave={() => setHoveredRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                        key={star}
                        className={cn(
                            'w-6 h-6 cursor-pointer transition-colors',
                            star <= (hoveredRating || currentRating)
                            ? 'text-accent fill-accent'
                            : 'text-muted-foreground'
                        )}
                        onClick={() => form.setValue('rating', star, { shouldValidate: true })}
                        onMouseEnter={() => setHoveredRating(star)}
                        />
                    ))}
                    </div>
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="comment"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Comment</FormLabel>
                <FormControl>
                    <Textarea placeholder="Share your experience with this car..." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
        </form>
        </Form>
    </div>
  );
}
