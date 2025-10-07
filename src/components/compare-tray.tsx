
'use client';

import { useCompare } from '@/context/CompareContext';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { X, Car as CarIcon, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';

export function CompareTray() {
  const { compareList, removeFromCompare, clearCompareList } = useCompare();

  const carIds = useMemo(() => compareList.map(c => c.id).join(','), [compareList]);

  if (compareList.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 animate-in slide-in-from-bottom-10">
      <Card className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="font-bold text-lg hidden sm:block">Compare Cars ({compareList.length}/3)</h3>
          <div className="flex items-center gap-2">
            {compareList.map((car) => (
              <div key={car.id} className="relative">
                <Image
                  src={car.imageUrls[0]}
                  alt={car.model}
                  width={80}
                  height={60}
                  className="rounded-md object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-5 w-5 rounded-full"
                  onClick={() => removeFromCompare(car.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
            {[...Array(3 - compareList.length)].map((_, index) => (
                <div key={index} className="w-20 h-[60px] bg-muted rounded-md flex items-center justify-center">
                    <CarIcon className="w-6 h-6 text-muted-foreground" />
                </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={clearCompareList}>
            Clear All
          </Button>
          <Button asChild disabled={compareList.length < 2}>
            <Link href={`/compare?cars=${carIds}`}>
                Compare <ArrowRight className="ml-2" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

    