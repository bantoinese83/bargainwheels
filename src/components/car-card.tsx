'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PlusCircle, MinusCircle, Star } from 'lucide-react';
import { useCompare } from '@/context/CompareContext';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import type { CarWithId } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

interface CarCardProps {
  car: CarWithId;
  className?: string;
  priority?: boolean;
}

export function CarCardSkeleton({ className }: { className?: string }) {
    return (
        <Card className={cn("overflow-hidden group relative border-0 bg-card/80", className)}>
            <Skeleton className="aspect-video w-full" />
            <CardContent className="p-3 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <div className="flex justify-between">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-1/4" />
                </div>
            </CardContent>
        </Card>
    )
}

export function CarCard({ car, className, priority = false }: CarCardProps) {
  const { compareList, addToCompare, removeFromCompare } = useCompare();
  const isComparing = compareList.some((c) => c.id === car.id);

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isComparing) {
      removeFromCompare(car.id);
    } else {
      addToCompare(car);
    }
  };

  return (
    <Card className={cn("overflow-hidden group relative border-0 bg-card/80", className)}>
        <Link href={`/cars/${car.id}`} className="block overflow-hidden rounded-t-md">
          <Image
            src={car.imageUrls[0]}
            alt={`Image of ${car.year} ${car.make} ${car.model}`}
            width={800}
            height={600}
            className="aspect-video object-cover w-full group-hover:scale-105 transition-transform duration-300"
            priority={priority}
            data-ai-hint={`${car.make.toLowerCase()} ${car.model.toLowerCase()}`}
          />
        </Link>
      <CardContent className="p-3">
        <div className="flex justify-between items-start">
            <h3 className="font-bold mb-1 truncate pr-2 flex-1">
            <Link href={`/cars/${car.id}`} className="hover:text-primary transition-colors">
                {car.year} {car.make} {car.model}
            </Link>
            </h3>
             <button onClick={handleCompareClick} className="p-1 rounded-full hover:bg-secondary">
                {isComparing ? <MinusCircle className="w-5 h-5 text-primary"/> : <PlusCircle className="w-5 h-5"/>}
             </button>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>${car.price.toFixed(2)}</span>
            <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-accent fill-accent" />
                <span>4.5</span>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
