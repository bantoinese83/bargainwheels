import { CARS, USERS } from "@/lib/mock-data";
import { CarCard } from "@/components/car-card";

export default function MyListingsPage() {
    const userListings = CARS.filter(car => car.ownerId === USERS[0].id);
    
    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">My Listings</h1>
             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {userListings.map(car => (
                    <CarCard key={car.id} car={car} />
                ))}
            </div>
        </div>
    )
}
