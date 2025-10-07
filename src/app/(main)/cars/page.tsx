'use client';

import { CarCard, CarCardSkeleton } from '@/components/car-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import Link from 'next/link';
import { Info, PlayCircle, Car } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit, orderBy, QueryConstraint } from "firebase/firestore";
import type { CarWithId } from '@/lib/types';
import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';


function BrowseCarsSkeleton() {
    return (
        <div className="space-y-16">
            <section className="relative h-[80vh] w-full">
                <Skeleton className="h-full w-full" />
                 <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 lg:p-16">
                    <div className="max-w-3xl">
                        <Skeleton className="h-16 w-3/4 mb-4" />
                        <Skeleton className="h-6 w-1/2 mb-6" />
                        <div className="flex items-center gap-4">
                           <Skeleton className="h-12 w-48" />
                           <Skeleton className="h-12 w-36" />
                        </div>
                    </div>
                </div>
            </section>
             <div className="container mx-auto px-4 space-y-12">
                <section className="p-4 border rounded-lg bg-card/50 backdrop-blur-sm -mt-28 relative z-10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                       <Skeleton className="h-10 w-full" />
                       <Skeleton className="h-10 w-full" />
                       <Skeleton className="h-10 w-full" />
                       <Skeleton className="h-10 w-full" />
                       <Skeleton className="h-10 w-full" />
                    </div>
                </section>
                <section>
                    <Skeleton className="h-10 w-52 mb-6" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(4)].map((_, i) => <CarCardSkeleton key={i} />)}
                    </div>
                </section>
                
                <section>
                    <Skeleton className="h-10 w-48 mb-6" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => <CarCardSkeleton key={i} />)}
                    </div>
                </section>
            </div>
        </div>
    )
}

export default function BrowseCarsPage() {
  const firestore = useFirestore();

  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 500);
  const [priceRange, setPriceRange] = useState('');
  const [yearRange, setYearRange] = useState('');
  
  const availableCarsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    
    const constraints: QueryConstraint[] = [where('status', '==', 'available')];

    if (debouncedSearch) {
        constraints.push(where('make', '>=', debouncedSearch));
        constraints.push(where('make', '<=', debouncedSearch + '\uf8ff'));
    }

    if (priceRange) {
        const [min, max] = priceRange.split('-').map(Number);
        constraints.push(where('price', '>=', min));
        if (max) {
             constraints.push(where('price', '<=', max));
        }
    }

    if (yearRange) {
        if (yearRange === 'before-2000') {
            constraints.push(where('year', '<', 2000));
        } else {
            const [min, max] = yearRange.split('-').map(Number);
            constraints.push(where('year', '>=', min));
            if (max) {
                constraints.push(where('year', '<=', max));
            }
        }
    }

    return query(collection(firestore, 'cars'), ...constraints);
  }, [firestore, debouncedSearch, priceRange, yearRange]);

  const { data: availableCars, isLoading } = useCollection<CarWithId>(availableCarsQuery);

  const justListedQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'cars'), where('status', '==', 'available'), orderBy('createdAt', 'desc'), limit(4));
  }, [firestore]);

  const { data: justListed, isLoading: isLoadingJustListed } = useCollection<CarWithId>(justListedQuery);
  
  const featuredCar = justListed?.[0];

  const handleSearch = () => {
    // This is handled by the useMemoFirebase hook reacting to state changes.
    // The useDebounce hook on `search` state already prevents rapid firing.
  };

  if (isLoadingJustListed) {
    return <BrowseCarsSkeleton />
  }

  if (!justListed || justListed.length === 0) {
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="space-y-2 lg:col-span-2">
              <label htmlFor="make-model" className="text-sm font-medium">Make & Model</label>
              <Input 
                id="make-model" 
                placeholder="e.g., Honda" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="price-range" className="text-sm font-medium">Price Range</label>
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger id="price-range">
                  <SelectValue placeholder="Any Price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any Price</SelectItem>
                  <SelectItem value="0-500">$0 - $500</SelectItem>
                  <SelectItem value="501-750">$501 - $750</SelectItem>
                  <SelectItem value="751-999.99">$751 - $999.99</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="year" className="text-sm font-medium">Year</label>
              <Select value={yearRange} onValueChange={setYearRange}>
                <SelectTrigger id="year">
                  <SelectValue placeholder="Any Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any Year</SelectItem>
                  <SelectItem value="2005-2010">2005 - 2010</SelectItem>
                  <SelectItem value="2000-2004">2000 - 2004</SelectItem>
                  <SelectItem value="before-2000">Before 2000</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={handleSearch}>Search</Button>
          </div>
        </section>

        {/* Just Listed */}
        <section>
          <h2 className="text-3xl font-headline font-bold mb-6">Just Listed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoadingJustListed ? 
              [...Array(4)].map((_, i) => <CarCardSkeleton key={i} />)
              : justListed?.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>
        
        {/* All Cars */}
        <section>
          <h2 className="text-3xl font-headline font-bold mb-6">All Cars</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoading ? 
              [...Array(8)].map((_, i) => <CarCardSkeleton key={i} />)
              : availableCars && availableCars.length > 0 ? (
                availableCars.map((car) => (
                    <CarCard key={car.id} car={car} />
                ))
              ) : (
                <div className="col-span-full">
                    <EmptyState
                        icon={Car}
                        title="No Matching Cars"
                        description="No cars matched your current filters. Try broadening your search."
                    />
                </div>
              )
            }
          </div>
        </section>
      </div>
    </div>
  );
}
