'use client';

import { CARS } from "@/lib/mock-data";
import { CarCard } from "@/components/car-card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useUser } from "@/firebase";

export default function DashboardPage() {
    const { user } = useUser();
    // TODO: Replace with actual user listings from Firestore
    const userListings = user ? CARS.filter(car => car.ownerId === 'user-1') : [];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Welcome, {user?.displayName || user?.email}!</h1>
                <p className="text-muted-foreground">Here's what's happening with your account today.</p>
            </div>

            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">My Active Listings ({userListings.length})</h2>
                <Button asChild>
                    <Link href="/list-car">List a New Car</Link>
                </Button>
            </div>

            {userListings.length > 0 ? (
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
