'use client';

import { CarCard } from '@/components/car-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import Link from 'next/link';
import { Info, PlayCircle, Car } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from "firebase/firestore";
import type { CarWithId } from '@/lib/types';
import { EmptyState } from '@/components/empty-state';


export default function BrowseCarsPage() {
  const firestore = useFirestore();
  
  const availableCarsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'cars'), where('status', '==', 'available'));
  }, [firestore]);

  const { data: availableCars, isLoading } = useCollection<CarWithId>(availableCarsQuery);

  const justListedQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'cars'), where('status', '==', 'available'), limit(4));
  }, [firestore]);

  const { data: justListed, isLoading: isLoadingJustListed } = useCollection<CarWithId>(justListedQuery);

  const popularMakesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // This is a simplified "popular makes", for a real app we'd need aggregation
    return query(collection(firestore, 'cars'), where('status', '==', 'available'), limit(4));
  }, [firestore]);

  const { data: popularMakes, isLoading: isLoadingPopularMakes } = useCollection<CarWithId>(popularMakesQuery);
  
  const featuredCar = availableCars?.[0];

  if (isLoading) {
    return <div className="container mx-auto px-4 py-12 text-center"><p>Loading cars...</p></div>
  }

  if (!availableCars || availableCars.length === 0) {
    return (
        <div className="container mx-auto px-4 py-12">
            <EmptyState
                icon={Car}
                title="No Cars Available"
                description="There are currently no cars for sale. Check back later or list your own car!"
                action={
                    <Button asChild>
                        <Link href="/list-car">List a Car</Link>
                    </Button>
                }
            />
        </div>
    )
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      {featuredCar && (
        <section className="relative h-[80vh] w-full">
          <Image
            src={featuredCar.imageUrls[0]}
            alt={featuredCar.model}
            fill
            className="object-cover"
            priority
            data-ai-hint={`${featuredCar.make.toLowerCase()} ${featuredCar.model.toLowerCase()}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 lg:p-16 text-white">
            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-6xl font-headline font-bold mb-4 tracking-tighter drop-shadow-lg">
                {featuredCar.year} {featuredCar.make} {featuredCar.model}
              </h1>
              <p className="max-w-xl text-lg text-white/80 line-clamp-3 mb-6 drop-shadow-md">
                {featuredCar.description}
              </p>
              <div className="flex items-center gap-4">
                <Button size="lg" asChild>
                    <Link href={`/checkout/${featuredCar.id}`}>
                        <PlayCircle className="mr-2" />
                        Buy Now - ${featuredCar.price.toFixed(2)}
                    </Link>
                </Button>
                 <Button size="lg" variant="secondary" asChild>
                    <Link href={`/cars/${featuredCar.id}`}>
                        <Info className="mr-2" />
                        More Info
                    </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 space-y-12">
        {/* Filters */}
        <section className="p-4 border rounded-lg bg-card/50 backdrop-blur-sm -mt-28 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <label htmlFor="make-model" className="text-sm font-medium">Make & Model</label>
              <Input id="make-model" placeholder="e.g., Honda Civic" />
            </div>
            <div className="space-y-2">
              <label htmlFor="price-range" className="text-sm font-medium">Price Range</label>
              <Select>
                <SelectTrigger id="price-range">
                  <SelectValue placeholder="Any Price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0-500">$0 - $500</SelectItem>
                  <SelectItem value="500-750">$500 - $750</SelectItem>
                  <SelectItem value="750-999">$750 - $999.99</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="year" className="text-sm font-medium">Year</label>
              <Select>
                <SelectTrigger id="year">
                  <SelectValue placeholder="Any Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2005-2010">2005 - 2010</SelectItem>
                  <SelectItem value="2000-2004">2000 - 2004</SelectItem>
                  <SelectItem value="before-2000">Before 2000</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full">Search</Button>
          </div>
        </section>

        {/* Just Listed */}
        <section>
          <h2 className="text-3xl font-headline font-bold mb-6">Just Listed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoadingJustListed ? <p>Loading...</p> : justListed?.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>
        
        {/* Popular Makes */}
        <section>
          <h2 className="text-3xl font-headline font-bold mb-6">Popular Makes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoadingPopularMakes ? <p>Loading...</p> : popularMakes?.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
