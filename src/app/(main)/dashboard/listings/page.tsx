'use client';

import { CarCard } from "@/components/car-card";
import { useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { CarWithId } from "@/lib/types";

export default function MyListingsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userListingsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'cars'), where('ownerId', '==', user.uid));
    }, [firestore, user]);

    const { data: userListings, isLoading } = useCollection<CarWithId>(userListingsQuery);
    
    if (isLoading) {
        return <div>Loading listings...</div>;
    }
    
    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">My Listings</h1>
             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {userListings && userListings.map(car => (
                    <CarCard key={car.id} car={car} />
                ))}
            </div>
            {userListings && userListings.length === 0 && <p>You have no listings.</p>}
        </div>
    )
}
