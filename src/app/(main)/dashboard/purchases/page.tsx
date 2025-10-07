'use client';

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { ShoppingBag } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { CarWithId } from "@/lib/types";
import { CarCard, CarCardSkeleton } from "@/components/car-card";

export default function MyPurchasesPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userPurchasesQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'cars'), where('buyerId', '==', user.uid));
    }, [firestore, user]);
    
    const { data: purchasedCars, isLoading } = useCollection<CarWithId>(userPurchasesQuery);

    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">My Purchases</h1>
            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => <CarCardSkeleton key={i} />)}
                </div>
            ) : purchasedCars && purchasedCars.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {purchasedCars.map(car => (
                        <CarCard key={car.id} car={car} />
                    ))}
                </div>
            ) : (
                <EmptyState
                    icon={ShoppingBag}
                    title="You have no purchases"
                    description="You haven't purchased any cars yet. Start browsing to find your next bargain ride."
                    action={
                        <Button asChild>
                            <Link href="/cars">Start Browsing</Link>
                        </Button>
                    }
                />
            )}
        </div>
    )
}
