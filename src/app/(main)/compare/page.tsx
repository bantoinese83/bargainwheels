'use client';

import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Tag, Gauge, Calendar, Palette, GitCommitHorizontal, Fuel, Wrench, ShieldCheck, Star, CarIcon } from 'lucide-react';
import React, { useMemo } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { CarWithId } from '@/lib/types';
import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

type SpecRowProps = {
    label: string;
    icon: React.ElementType;
    values: (string | number | undefined | null)[];
};

const SpecRow: React.FC<SpecRowProps> = ({ label, icon: Icon, values }) => {
    const firstValue = values[0];
    const isDifferent = values.some(val => val !== firstValue && val !== undefined && val !== null);

    return (
        <div className="grid grid-cols-4 items-center gap-4 py-3 px-4 even:bg-muted/50">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium">
                <Icon className="w-4 h-4 text-muted-foreground" />
                {label}
            </div>
            {values.map((value, index) => (
                <div key={index} className={`col-span-1 text-sm font-semibold capitalize ${isDifferent ? 'text-accent' : ''}`}>
                    {value ?? 'N/A'}
                </div>
            ))}
        </div>
    );
};

function CarCompareCardSkeleton() {
    return (
        <Card className="overflow-hidden">
            <Skeleton className="aspect-video w-full" />
            <CardHeader>
                <Skeleton className="h-5 w-3/4" />
            </CardHeader>
            <CardFooter>
                <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    )
}

function CarCompareCard({ carId }: { carId: string }) {
    const firestore = useFirestore();
    const carRef = useMemoFirebase(() => {
        if (!firestore || !carId) return null;
        return doc(firestore, 'cars', carId);
    }, [firestore, carId]);
    const { data: car, isLoading } = useDoc<CarWithId>(carRef);
    
    if (isLoading) return <CarCompareCardSkeleton />

    if (!car) return <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center h-full"><p className="text-muted-foreground">Car not found</p></div>

    return (
        <Card className="overflow-hidden">
            <Image
                src={car.imageUrls[0]}
                alt={`${car.year} ${car.make} ${car.model}`}
                width={400}
                height={300}
                className="aspect-video w-full object-cover"
            />
            <CardHeader>
                <CardTitle className="text-lg truncate">{car.year} {car.make} {car.model}</CardTitle>
            </CardHeader>
            <CardFooter>
                    <Button asChild className="w-full">
                    <Link href={`/cars/${car.id}`}>View Details</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}

function CarCompareColumn({ carId }: { carId: string | null }) {
    const firestore = useFirestore();
    const carRef = useMemoFirebase(() => {
        if (!firestore || !carId) return null;
        return doc(firestore, 'cars', carId);
    }, [firestore, carId]);
    const { data: car, isLoading } = useDoc<CarWithId>(carRef);

    if (isLoading) {
         return {
            card: <CarCompareCardSkeleton />,
            data: null
        }
    }
    if (!car) {
        return {
            card: (
                <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center h-full">
                    <p className="text-muted-foreground">Select a car</p>
                </div>
            ),
            data: null
        }
    }
    return {
        card: <CarCompareCard carId={car.id} />,
        data: car
    }
}


export default function ComparePage() {
    const searchParams = useSearchParams();
    const carIds = useMemo(() => searchParams.get('cars')?.split(',') || [], [searchParams]);

    if (carIds.length < 2) {
        return (
            <div className="container mx-auto px-4 py-12">
                <EmptyState
                    icon={CarIcon}
                    title="Select Cars to Compare"
                    description="Please select at least two cars from the browse page to start a comparison."
                    action={
                        <Button asChild>
                            <Link href="/cars">Browse Cars</Link>
                        </Button>
                    }
                />
            </div>
        );
    }

    const carColumns = [
        carIds[0] || null,
        carIds[1] || null,
        carIds[2] || null
    ].map((id) => CarCompareColumn({ carId: id }));

    const displayCarsData = carColumns.map(c => c.data);


    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-headline font-bold mb-2 text-center">Car Comparison</h1>
            <p className="text-muted-foreground text-center mb-8">Here are your selected cars, side-by-side.</p>
            
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="col-span-1"></div>
                {carColumns.map((col, index) => (
                    <div key={carIds[index] || `placeholder-${index}`} className="col-span-1">
                       {col.card}
                    </div>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Specifications</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y">
                        <SpecRow label="Price" icon={Tag} values={displayCarsData.map(c => c && `$${c.price.toFixed(2)}`)} />
                        <SpecRow label="Year" icon={Calendar} values={displayCarsData.map(c => c?.year)} />
                        <SpecRow label="Mileage" icon={Gauge} values={displayCarsData.map(c => c && `${c.mileage.toLocaleString()} mi`)} />
                        <SpecRow label="Make" icon={Wrench} values={displayCarsData.map(c => c?.make)} />
                        <SpecRow label="Model" icon={Wrench} values={displayCarsData.map(c => c?.model)} />
                        <SpecRow label="Color" icon={Palette} values={displayCarsData.map(c => c?.color)} />
                        <SpecRow label="Transmission" icon={GitCommitHorizontal} values={displayCarsData.map(c => c?.transmission)} />
                        <SpecRow label="Fuel Type" icon={Fuel} values={displayCarsData.map(c => c?.fuelType)} />
                        <SpecRow label="VIN" icon={ShieldCheck} values={displayCarsData.map(c => c?.VIN)} />
                    </div>
                </CardContent>
            </Card>

             <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Features</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-4 gap-4">
                        <div className="col-span-1"></div>
                        {displayCarsData.map((car, index) => (
                            <div key={car?.id || `features-placeholder-${index}`} className="col-span-1 space-y-2">
                                {car ? (
                                    car.features && car.features.length > 0 ? (
                                        car.features.map(feature => (
                                            <div key={feature} className="flex items-center gap-2 text-sm">
                                                <Star className="w-4 h-4 text-accent fill-accent" />
                                                <span>{feature}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-muted-foreground text-sm italic">No features listed</div>
                                    )
                                ) : (
                                     <div className="text-muted-foreground text-sm italic">-</div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="grid grid-cols-4 gap-8">
                        <div className="col-span-1"></div>
                        {displayCarsData.map((car, index) => (
                            <div key={car?.id || `desc-placeholder-${index}`} className="col-span-1">
                                {car ? (
                                    <p className="text-sm text-foreground/80 leading-relaxed">{car.description}</p>
                                ): (
                                    <div className="text-muted-foreground">-</div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
