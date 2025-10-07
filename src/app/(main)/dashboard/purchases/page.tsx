'use client';

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { ShoppingBag } from "lucide-react";

export default function MyPurchasesPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">My Purchases</h1>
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
        </div>
    )
}
