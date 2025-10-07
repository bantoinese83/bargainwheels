
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Gauge, Palette, GitCommitHorizontal, PlusCircle, MinusCircle } from 'lucide-react';
import { useCompare } from '@/context/CompareContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Car } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface CarCardProps {
  car: Car;
  className?: string;
  priority?: boolean;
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
    <Card className={cn("overflow-hidden flex flex-col group relative", className)}>
       <Button 
        size="sm"
        variant={isComparing ? 'default' : 'secondary'}
        className="absolute top-2 right-2 z-10"
        onClick={handleCompareClick}
       >
        {isComparing ? <MinusCircle /> : <PlusCircle />}
        <span className="ml-2">{isComparing ? 'Remove' : 'Compare'}</span>
       </Button>
      <CardHeader className="p-0">
        <Link href={`/cars/${car.id}`} className="block overflow-hidden">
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
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-bold mb-1">
          <Link href={`/cars/${car.id}`} className="hover:text-primary transition-colors">
            {car.year} {car.make} {car.model}
          </Link>
        </CardTitle>
        <div className="text-2xl font-headline font-bold text-primary mb-2">
          ${car.price.toFixed(2)}
        </div>
        <CardDescription className="line-clamp-2 text-sm">
          {car.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0 text-xs text-muted-foreground flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4" />
          <span>{car.mileage.toLocaleString()} mi</span>
        </div>
        <div className="flex items-center gap-2">
           <GitCommitHorizontal className="w-4 h-4" />
          <span className="capitalize">{car.transmission}</span>
        </div>
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4" />
          <span>{car.color}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
