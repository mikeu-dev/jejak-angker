'use server';

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
  increment,
  runTransaction,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firestore, storage } from './firebase';
import type { HauntedLocation, Coordinate } from './types';

// Fetch all approved locations
export async function getApprovedLocations(): Promise<HauntedLocation[]> {
  try {
    const q = query(
      collection(firestore, 'locations'),
      where('status', '==', 'approved')
    );
    const querySnapshot = await getDocs(q);
    const locations: HauntedLocation[] = [];
    querySnapshot.forEach((doc) => {
      locations.push({ id: doc.id, ...doc.data() } as HauntedLocation);
    });
    return locations;
  } catch (error) {
    console.error("Error fetching approved locations:", error);
    return [];
  }
}

// Submit a new location
export async function submitLocation(
  data: {
    name: string;
    story?: string;
    category: HauntedLocation['category'];
    coordinates: Coordinate;
    photo?: File;
  },
  user: { uid: string; displayName: string | null }
): Promise<{ success: boolean; message: string }> {
  
  if (!user) {
    return { success: false, message: 'You must be logged in to submit a location.' };
  }

  try {
    let photoUrl = '';
    if (data.photo && data.photo.size > 0) {
      const storageRef = ref(storage, `locations/${user.uid}/${Date.now()}_${data.photo.name}`);
      const snapshot = await uploadBytes(storageRef, data.photo);
      photoUrl = await getDownloadURL(snapshot.ref);
    }

    await addDoc(collection(firestore, 'locations'), {
      name: data.name,
      story: data.story || '',
      category: data.category,
      coordinates: data.coordinates,
      photoUrl,
      status: 'pending',
      serem_votes: 0,
      biasa_votes: 0,
      submittedBy: user.uid,
      submittedByName: user.displayName || 'Anonymous',
      createdAt: serverTimestamp(),
    });

    return { success: true, message: 'Location submitted for review!' };
  } catch (error) {
    console.error('Error submitting location:', error);
    return { success: false, message: 'Failed to submit location. Please try again.' };
  }
}

// Vote on a location
export async function voteOnLocation(
  locationId: string,
  voteType: 'serem' | 'biasa',
  userId: string
): Promise<{ success: boolean; message?: string }> {
  const locationRef = doc(firestore, 'locations', locationId);
  const voteRef = doc(firestore, `locations/${locationId}/votes`, userId);

  try {
    await runTransaction(firestore, async (transaction) => {
      const voteDoc = await transaction.get(voteRef);

      if (voteDoc.exists()) {
        throw new Error('You have already voted on this location.');
      }

      const voteField = voteType === 'serem' ? 'serem_votes' : 'biasa_votes';
      transaction.update(locationRef, { [voteField]: increment(1) });
      transaction.set(voteRef, { votedAt: serverTimestamp() });
    });
    return { success: true };
  } catch (error: any) {
    console.error('Error voting on location:', error);
    return { success: false, message: error.message || 'Failed to register vote.' };
  }
}
