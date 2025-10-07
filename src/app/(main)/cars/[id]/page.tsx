'use client';

import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Star,
  Gauge,
  Palette,
  GitCommitHorizontal,
  Fuel,
  Calendar,
  ShieldCheck,
  Tag,
  Wrench,
  MessageSquare,
  MessageCircle,
} from 'lucide-react';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query } from 'firebase/firestore';
import type { CarWithId, ReviewWithId, UserProfileWithId } from '@/lib/types';
import Link from 'next/link';
import { AddReviewForm } from '@/components/add-review-form';
import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

type CarDetailPageProps = {
  params: { id: string };
};

function ReviewItem({ review }: { review: ReviewWithId }) {
    const firestore = useFirestore();

    const reviewerRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return doc(firestore, 'users', review.reviewerId);
    }, [firestore, review.reviewerId]);
    const { data: reviewer, isLoading } = useDoc<UserProfileWithId>(reviewerRef);

    if (isLoading || !reviewer) {
        return (
             <div className="flex gap-4 animate-pulse">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className='space-y-2'>
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>
        )
    }

    return (
        <div className="flex gap-4">
            <Avatar>
                <AvatarImage src={reviewer?.avatarUrl} alt={reviewer?.username} data-ai-hint="user portrait"/>
                <AvatarFallback>{reviewer?.username.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
                <div className="flex items-center gap-2 mb-1">
                <p className="font-semibold">{reviewer?.username}</p>
                <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-accent fill-accent' : 'text-muted-foreground'}`}/>
                    ))}
                </div>
                </div>
                <p className="text-muted-foreground text-sm">{new Date(review.createdAt).toLocaleDateString()}</p>
                <p className="mt-2">{review.comment}</p>
            </div>
        </div>
    )
}

function CarDetailSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardContent className="p-0">
                            <Skeleton className="w-full aspect-video rounded-t-lg" />
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-48" />
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {[...Array(9)].map((_, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                                    <Skeleton className="w-5 h-5 rounded" />
                                    <div>
                                        <Skeleton className="h-3 w-12 mb-1" />
                                        <Skeleton className="h-4 w-20" />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                             <Skeleton className="h-8 w-40" />
                        </CardHeader>
                        <CardContent className="space-y-2">
                             <Skeleton className="h-4 w-full" />
                             <Skeleton className="h-4 w-full" />
                             <Skeleton className="h-4 w-4/5" />
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1 space-y-6">
                    <div className="sticky top-24 space-y-6">
                        <Card>
                            <CardHeader>
                                <Skeleton className="h-9 w-3/4" />
                                <Skeleton className="h-5 w-1/2" />
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Skeleton className="h-10 w-1/3" />
                                <Separator />
                                <div className="space-y-4">
                                    <Skeleton className="h-5 w-32" />
                                    <div className="flex items-center gap-4">
                                        <Skeleton className="h-12 w-12 rounded-full" />
                                        <div>
                                            <Skeleton className="h-5 w-24 mb-1" />
                                            <Skeleton className="h-4 w-32" />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <div className="grid grid-cols-1 gap-2">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    </div>
                </div>
            </div>
            <Card className="mt-8">
                <CardHeader>
                    <Skeleton className="h-8 w-32" />
                </CardHeader>
                <CardContent>
                     <Skeleton className="h-24 w-full" />
                </CardContent>
            </Card>
        </div>
    );
}

export default function CarDetailPage({ params }: CarDetailPageProps) {
  const { id: carId } = params;
  const firestore = useFirestore();

  const carRef = useMemoFirebase(() => {
    if (!firestore || !carId) return null;
    return doc(firestore, 'cars', carId);
  }, [firestore, carId]);
  const { data: car, isLoading: isLoadingCar } = useDoc<CarWithId>(carRef);
  
  const ownerRef = useMemoFirebase(() => {
    if (!firestore || !car) return null;
    return doc(firestore, 'users', car.ownerId);
  }, [firestore, car]);
  const { data: owner, isLoading: isLoadingOwner } = useDoc<UserProfileWithId>(ownerRef);

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore || !carId) return null;
    return query(collection(firestore, 'cars', carId, 'reviews'));
  }, [firestore, carId]);
  const { data: reviews, isLoading: isLoadingReviews } = useCollection<ReviewWithId>(reviewsQuery);
  
  if (isLoadingCar || isLoadingOwner || isLoadingReviews) {
    return <CarDetailSkeleton />;
  }

  if (!car || !owner) {
    notFound();
  }

  const averageRating =
    reviews && reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0;

  const SpecItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | number }) => (
    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
      <Icon className="w-5 h-5 text-primary" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-semibold capitalize">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Images and Specs */}
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardContent className="p-0">
              <Carousel className="w-full">
                <CarouselContent>
                  {car.imageUrls.map((url, index) => (
                    <CarouselItem key={index}>
                      <Image
                        src={url}
                        alt={`${car.year} ${car.make} ${car.model} - Image ${index + 1}`}
                        width={1200}
                        height={800}
                        className="aspect-video object-cover w-full rounded-t-lg"
                        priority={index === 0}
                        data-ai-hint={`${car.make.toLowerCase()} car`}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="ml-16" />
                <CarouselNext className="mr-16" />
              </Carousel>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Specifications</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <SpecItem icon={Tag} label="Price" value={`$${car.price.toFixed(2)}`} />
                <SpecItem icon={Gauge} label="Mileage" value={`${car.mileage.toLocaleString()} mi`} />
                <SpecItem icon={Calendar} label="Year" value={car.year} />
                <SpecItem icon={Palette} label="Color" value={car.color} />
                <SpecItem icon={GitCommitHorizontal} label="Transmission" value={car.transmission} />
                <SpecItem icon={Fuel} label="Fuel Type" value={car.fuelType} />
                <SpecItem icon={Wrench} label="Make" value={car.make} />
                <SpecItem icon={Wrench} label="Model" value={car.model} />
                <SpecItem icon={ShieldCheck} label="VIN" value={car.VIN} />
            </CardContent>
          </Card>

           <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/80 leading-relaxed">{car.description}</p>
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Title, Price, Seller, CTA */}
        <div className="lg:col-span-1 space-y-6">
          <div className="sticky top-24 space-y-6">
            <Card className="overflow-hidden">
                <CardHeader>
                    <h1 className="text-3xl font-bold font-headline">{car.year} {car.make} {car.model}</h1>
                    <div className="flex items-center gap-2">
                        {reviews && reviews.length > 0 && (
                            <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-accent fill-accent" />
                                <span className="font-bold">{averageRating.toFixed(1)}</span>
                                <span className="text-sm text-muted-foreground">({reviews.length} reviews)</span>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-4xl font-bold text-primary">${car.price.toFixed(2)}</div>
                  <div className="flex flex-wrap gap-2">
                    {car.features?.map((feature, i) => (
                      <Badge key={i} variant="secondary">{feature}</Badge>
                    ))}
                  </div>
                  <Separator />
                   {owner && (
                        <div className="space-y-4">
                            <h3 className="font-semibold">Seller Information</h3>
                            <div className="flex items-center gap-4">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={owner.avatarUrl} alt={owner.username} data-ai-hint="person avatar" />
                                    <AvatarFallback>{owner.username.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-bold">{owner.username}</p>
                                    <p className="text-sm text-muted-foreground">Member since {new Date(owner.createdAt).getFullYear()}</p>
                                </div>
                            </div>
                        </div>
                   )}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-2">
              <Button size="lg" asChild>
                <Link href={`/checkout/${car.id}`}>Buy Now</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href={`mailto:${owner.email}?subject=Inquiry about the ${car.year} ${car.make} ${car.model}`}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contact Seller
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
       {/* Reviews Section */}
        <Card className="mt-8">
            <CardHeader>
            <CardTitle>Reviews ({reviews?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
            {reviews && reviews.length > 0 ? (
                reviews.map((review) => <ReviewItem key={review.id} review={review} />)
            ) : (
                <EmptyState
                    icon={MessageCircle}
                    title="No reviews yet"
                    description="Be the first to share your thoughts on this car."
                    className="py-8"
                />
            )}
            <Separator className="my-6" />
            <AddReviewForm carId={carId} />
            </CardContent>
        </Card>
    </div>
  );
}
