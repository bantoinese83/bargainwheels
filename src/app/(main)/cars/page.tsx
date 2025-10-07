import { CarCard } from '@/components/car-card';
import { CARS } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function BrowseCarsPage() {
  const availableCars = CARS.filter((car) => car.status === 'available');
  const featuredCar = availableCars[0];
  const justListed = availableCars.slice(0, 4);
  const popularMakes = availableCars.slice(4, 8);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-headline font-bold mb-4 tracking-tighter">
          Find Your Next Bargain Ride
        </h1>
        <p className="max-w-3xl mx-auto text-muted-foreground md:text-xl">
          Discover a curated selection of affordable vehicles, all under $999.99. Your next car is just a few clicks away.
        </p>
      </section>

      {/* Filters */}
      <section className="mb-8 p-4 border rounded-lg bg-card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label htmlFor="make-model" className="text-sm font-medium">Make & Model</label>
            <Input id="make-model" placeholder="e.g., Honda Civic" />
          </div>
          <div className="space-y-2">
            <label htmlFor="price-range" className="text-sm font-medium">Price Range</label>
            <Select>
              <SelectTrigger id="price-range">
                <SelectValue placeholder="Any Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-500">$0 - $500</SelectItem>
                <SelectItem value="500-750">$500 - $750</SelectItem>
                <SelectItem value="750-999">$750 - $999.99</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
             <label htmlFor="year" className="text-sm font-medium">Year</label>
             <Select>
              <SelectTrigger id="year">
                <SelectValue placeholder="Any Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2005-2010">2005 - 2010</SelectItem>
                <SelectItem value="2000-2004">2000 - 2004</SelectItem>
                <SelectItem value="before-2000">Before 2000</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button className="w-full bg-accent hover:bg-accent/90">Search</Button>
        </div>
      </section>

      {/* Sections */}
      <div className="space-y-12">
        {/* Featured Car - like Netflix hero */}
        {featuredCar && (
            <section>
                <h2 className="text-3xl font-headline font-bold mb-6">Featured Vehicle</h2>
                <CarCard car={featuredCar} priority={true} />
            </section>
        )}

        {/* Just Listed */}
        <section>
          <h2 className="text-3xl font-headline font-bold mb-6">Just Listed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {justListed.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>
        
        {/* Popular Makes */}
        <section>
          <h2 className="text-3xl font-headline font-bold mb-6">Popular Makes</h2>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularMakes.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
