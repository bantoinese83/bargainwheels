'use client';

import { CarCard } from "@/components/car-card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { CarWithId } from "@/lib/types";

export default function DashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userListingsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'cars'), where('ownerId', '==', user.uid));
    }, [firestore, user]);
    
    const { data: userListings, isLoading } = useCollection<CarWithId>(userListingsQuery);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Welcome, {user?.displayName || user?.email}!</h1>
                <p className="text-muted-foreground">Here's what's happening with your account today.</p>
            </div>

            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">My Active Listings ({userListings?.length || 0})</h2>
                <Button asChild>
                    <Link href="/list-car">List a New Car</Link>
                </Button>
            </div>

            {isLoading ? (
                 <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground">Loading your listings...</p>
                </div>
            ) : userListings && userListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {userListings.map(car => (
                        <CarCard key={car.id} car={car} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground">You don't have any active listings.</p>
                    <Button asChild className="mt-4">
                        <Link href="/list-car">List Your First Car</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
