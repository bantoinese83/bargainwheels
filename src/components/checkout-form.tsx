'use client';

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import type { CarWithId } from '@/lib/types';
import { useUser, useFirestore, addDocumentNonBlocking, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc, collection, serverTimestamp } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';


type CheckoutFormProps = {
  car: CarWithId;
};

export function CheckoutForm({ car }: CheckoutFormProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const processingFee = 29.99;
  const total = car.price + processingFee;

  const carRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'cars', car.id);
  }, [firestore, car.id]);

  const transactionsCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'transactions');
  }, [firestore]);


  const handleConfirmPurchase = async () => {
    if (!user || !firestore || !carRef || !transactionsCollectionRef) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to make a purchase.',
      });
      return;
    }

    // 1. Create a transaction document
    const transactionData = {
      carId: car.id,
      buyerId: user.uid,
      sellerId: car.ownerId,
      transactionDate: serverTimestamp(),
      amount: total,
      status: 'completed' as const, // Assuming instant completion for this mock
    };
    await addDocumentNonBlocking(transactionsCollectionRef, transactionData);

    // 2. Update the car document
    updateDocumentNonBlocking(carRef, {
      status: 'sold',
      buyerId: user.uid,
    });
    
    toast({
      title: 'Purchase Confirmed!',
      description: `Congratulations on your new ${car.year} ${car.make} ${car.model}!`,
    });

    router.push('/dashboard/purchases');
  }


  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold font-headline">Complete Your Purchase</h1>
        <p className="text-muted-foreground">You're just one step away from your new car.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>
          <Card>
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Image
                  src={car.imageUrls[0]}
                  alt={`Image of ${car.year} ${car.make} ${car.model}`}
                  width={150}
                  height={100}
                  className="rounded-md object-cover"
                  data-ai-hint="car side"
                />
                <div>
                  <h3 className="font-semibold">{car.year} {car.make} {car.model}</h3>
                  <p className="text-sm text-muted-foreground">{car.color}</p>
                  <p className="text-lg font-bold mt-2">${car.price.toFixed(2)}</p>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Car Price</span>
                  <span>${car.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Processing Fee</span>
                  <span>${processingFee.toFixed(2)}</span>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Form */}
        <div>
           <h2 className="text-2xl font-semibold mb-4">Payment Details</h2>
           <Card>
            <CardHeader>
                <CardTitle>Enter Payment Information</CardTitle>
                <CardDescription>Stripe integration coming soon. This is a mock form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="card-name">Name on Card</Label>
                    <Input id="card-name" placeholder="John Doe" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="card-number">Card Number</Label>
                    <Input id="card-number" placeholder="**** **** **** 1234" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label htmlFor="expiry">Expiry</Label>
                        <Input id="expiry" placeholder="MM/YY" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="cvc">CVC</Label>
                        <Input id="cvc" placeholder="123" />
                    </div>
                </div>
                <div className="flex items-center space-x-2 pt-2">
                    <Checkbox id="terms" />
                    <Label htmlFor="terms" className="text-sm text-muted-foreground">
                        I agree to the <a href="#" className="underline">terms and conditions</a>
                    </Label>
                </div>
            </CardContent>
            <CardFooter>
                 <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleConfirmPurchase}>Confirm Purchase</Button>
            </CardFooter>
           </Card>
        </div>
      </div>
    </div>
  );
}
