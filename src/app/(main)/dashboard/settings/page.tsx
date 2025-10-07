'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser, useFirestore, useDoc, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import type { UserProfileWithId } from '@/lib/types';
import { updateProfile } from 'firebase/auth';
import { Skeleton } from "@/components/ui/skeleton";

const profileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
});

type ProfileInputs = z.infer<typeof profileSchema>;


function SettingsPageSkeleton() {
    return (
        <div>
            <Skeleton className="h-9 w-48 mb-6" />
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-56 mb-2" />
                    <Skeleton className="h-4 w-72" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4 max-w-lg">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div className="space-y-2">
                             <Skeleton className="h-4 w-12" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <Skeleton className="h-10 w-32" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function SettingsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const userProfileRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading } = useDoc<UserProfileWithId>(userProfileRef);

    const form = useForm<ProfileInputs>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            username: '',
            email: '',
        }
    });

    useEffect(() => {
        if (userProfile) {
            form.reset({
                username: userProfile.username || '',
                email: userProfile.email || '',
            });
        }
    }, [userProfile, form]);

    const onSubmit = (data: ProfileInputs) => {
        if (!userProfileRef || !user) return;

        updateDocumentNonBlocking(userProfileRef, { username: data.username });

        if (user) {
            updateProfile(user, { displayName: data.username });
        }
        
        toast({
            title: 'Profile Updated',
            description: 'Your changes have been saved.',
        });
    };

    if (isLoading || !userProfile) {
        return <SettingsPageSkeleton />
    }

    return (
        <div>
            <h1 className="text-3xl font-bold font-headline mb-6">Settings</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your account details here.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input id="username" {...form.register('username')} />
                            {form.formState.errors.username && <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" {...form.register('email')} disabled />
                             {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
                        </div>
                        <Button type="submit">Save Changes</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
