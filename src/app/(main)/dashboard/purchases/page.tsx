import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function MyPurchasesPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">My Purchases</h1>
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">You haven't purchased any cars yet.</p>
                <Button asChild className="mt-4">
                    <Link href="/cars">Start Browsing</Link>
                </Button>
            </div>
        </div>
    )
}
