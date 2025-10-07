'use client';

import { CarCard, CarCardSkeleton } from "@/components/car-card";
import { useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { CarWithId } from "@/lib/types";
import { EmptyState } from "@/components/empty-state";
import { List } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function MyListingsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userListingsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'cars'), where('ownerId', '==', user.uid));
    }, [firestore, user]);

    const { data: userListings, isLoading } = useCollection<CarWithId>(userListingsQuery);
    
    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">My Listings</h1>
             {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => <CarCardSkeleton key={i} />)}
                </div>
            ) : userListings && userListings.length > 0 ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {userListings.map(car => (
                        <CarCard key={car.id} car={car} />
                    ))}
                </div>
            ) : (
                <EmptyState
                    icon={List}
                    title="You have no listings"
                    description="You haven't listed any cars for sale yet. Get started by listing your first car."
                    action={
                        <Button asChild>
                            <Link href="/list-car">List a Car</Link>
                        </Button>
                    }
                />
            )}
        </div>
    )
}

    