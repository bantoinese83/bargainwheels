'use client';

import { CarCard, CarCardSkeleton } from "@/components/car-card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { CarWithId } from "@/lib/types";
import { EmptyState } from "@/components/empty-state";
import { List } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function DashboardPageSkeleton() {
    return (
        <div className="space-y-8">
             <div>
                <Skeleton className="h-9 w-64 mb-2" />
                <Skeleton className="h-5 w-80" />
            </div>

            <div className="flex items-center justify-between">
                 <Skeleton className="h-8 w-52" />
                 <Skeleton className="h-10 w-36" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <CarCardSkeleton key={i} />)}
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userListingsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'cars'), where('ownerId', '==', user.uid));
    }, [firestore, user]);
    
    const { data: userListings, isLoading } = useCollection<CarWithId>(userListingsQuery);

     if (isLoading) {
        return <DashboardPageSkeleton />
    }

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

            {userListings && userListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {userListings.map(car => (
                        <CarCard key={car.id} car={car} />
                    ))}
                </div>
            ) : (
                <EmptyState
                    icon={List}
                    title="You have no active listings"
                    description="You haven't listed any cars for sale yet. Get started by listing your first car."
                    action={
                        <Button asChild>
                            <Link href="/list-car">List Your First Car</Link>
                        </Button>
                    }
                />
            )}
        </div>
    );
}
