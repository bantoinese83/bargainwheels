'use client';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, Firestore, serverTimestamp } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { UserProfile } from '@/lib/types';


/**
 * Handles the sign-up process including user creation in Auth and profile creation in Firestore.
 */
export async function handleEmailSignUp(
    auth: Auth, 
    firestore: Firestore, 
    email: string, 
    password: string,
    username: string
) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update the user's profile in Firebase Auth
    await updateProfile(user, { displayName: username });
    
    // Create the user profile document in Firestore
    const userProfile: Omit<UserProfile, 'id'> = {
      username,
      email: user.email!,
      avatarUrl: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isSeller: false, // Default value
    };

    const userDocRef = doc(firestore, 'users', user.uid);
    setDocumentNonBlocking(userDocRef, userProfile, { merge: true });

    return { userCredential, error: null };
  } catch (error: any) {
    return { userCredential: null, error };
  }
}

/**
 * Handles the email and password sign-in process.
 */
export async function handleEmailSignIn(auth: Auth, email: string, password: string) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { userCredential, error: null };
  } catch (error: any) {
    return { userCredential: null, error };
  }
}
