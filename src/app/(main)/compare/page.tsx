'use client';

import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Tag, Gauge, Calendar, Palette, GitCommitHorizontal, Fuel, Wrench, ShieldCheck, Star, CarIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { CarWithId } from '@/lib/types';
import { EmptyState } from '@/components/empty-state';

type SpecRowProps = {
    label: string;
    icon: React.ElementType;
    values: (string | number | undefined)[];
};

const SpecRow: React.FC<SpecRowProps> = ({ label, icon: Icon, values }) => {
    const firstValue = values[0];
    const isDifferent = values.some(val => val !== firstValue);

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

function CarCompareCard({ carId }: { carId: string }) {
    const firestore = useFirestore();
    const carRef = useMemoFirebase(() => {
        if (!firestore || !carId) return null;
        return doc(firestore, 'cars', carId);
    }, [firestore, carId]);
    const { data: car, isLoading } = useDoc<CarWithId>(carRef);
    
    if (isLoading) return <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center h-full"><p className="text-muted-foreground">Loading...</p></div>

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
                <CardTitle className="text-lg">{car.year} {car.make} {car.model}</CardTitle>
            </CardHeader>
            <CardFooter>
                    <Button asChild className="w-full">
                    <Link href={`/cars/${car.id}`}>View Details</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}

export default function ComparePage() {
    const searchParams = useSearchParams();
    const firestore = useFirestore();
    const carIds = searchParams.get('cars')?.split(',') || [];
    
    const [carsToCompare, setCarsToCompare] = useState<(CarWithId | null)[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCars = async () => {
            if (!firestore || carIds.length === 0) {
                setIsLoading(false);
                setCarsToCompare([]);
                return;
            }
            setIsLoading(true);
            const carPromises = carIds.map(id => {
                const carRef = doc(firestore, 'cars', id);
                const { getDoc } = require('firebase/firestore');
                return getDoc(carRef);
            });
            const carSnapshots = await Promise.all(carPromises);
            const cars = carSnapshots.map(snap => snap.exists() ? ({ id: snap.id, ...snap.data() } as CarWithId) : null);
            setCarsToCompare(cars);
            setIsLoading(false);
        };
        fetchCars();
    }, [firestore, searchParams]);


    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <h1 className="text-3xl font-bold mb-4">Loading Comparison...</h1>
            </div>
        )
    }

    if (carsToCompare.length === 0) {
        return (
            <div className="container mx-auto px-4 py-12">
                <EmptyState
                    icon={CarIcon}
                    title="Nothing to Compare"
                    description="Please select at least one car to start a comparison."
                    action={
                        <Button asChild>
                            <Link href="/cars">Browse Cars</Link>
                        </Button>
                    }
                />
            </div>
        );
    }
    
    const displayCars = [
        ...carsToCompare,
        ...Array(3 - carsToCompare.length).fill(null)
    ];


    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-headline font-bold mb-2 text-center">Car Comparison</h1>
            <p className="text-muted-foreground text-center mb-8">Here are your selected cars, side-by-side.</p>
            
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="col-span-1"></div>
                {displayCars.map((car, index) => (
                    <div key={car?.id || `placeholder-${index}`} className="col-span-1">
                        {car ? (
                           <CarCompareCard carId={car.id} />
                        ) : (
                             <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center h-full">
                                <p className="text-muted-foreground">Select a car</p>
                             </div>
                        )}
                    </div>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Specifications</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y">
                        <SpecRow label="Price" icon={Tag} values={displayCars.map(c => c && `$${c.price.toFixed(2)}`)} />
                        <SpecRow label="Year" icon={Calendar} values={displayCars.map(c => c?.year)} />
                        <SpecRow label="Mileage" icon={Gauge} values={displayCars.map(c => c && `${c.mileage.toLocaleString()} mi`)} />
                        <SpecRow label="Make" icon={Wrench} values={displayCars.map(c => c?.make)} />
                        <SpecRow label="Model" icon={Wrench} values={displayCars.map(c => c?.model)} />
                        <SpecRow label="Color" icon={Palette} values={displayCars.map(c => c?.color)} />
                        <SpecRow label="Transmission" icon={GitCommitHorizontal} values={displayCars.map(c => c?.transmission)} />
                        <SpecRow label="Fuel Type" icon={Fuel} values={displayCars.map(c => c?.fuelType)} />
                        <SpecRow label="VIN" icon={ShieldCheck} values={displayCars.map(c => c?.VIN)} />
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
                        {displayCars.map((car, index) => (
                            <div key={car?.id || `features-placeholder-${index}`} className="col-span-1 space-y-2">
                                {car && car.features && car.features.length > 0 ? (
                                    car.features.map(feature => (
                                        <div key={feature} className="flex items-center gap-2 text-sm">
                                            <Star className="w-4 h-4 text-accent fill-accent" />
                                            <span>{feature}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-muted-foreground text-sm italic">{car ? 'No features listed' : '-'}</div>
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
                        {displayCars.map((car, index) => (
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
