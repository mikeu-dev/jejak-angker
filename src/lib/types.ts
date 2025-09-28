import type { Timestamp } from 'firebase/firestore';

export type Coordinate = {
  lat: number;
  lng: number;
};

export interface HauntedLocation {
  id: string;
  name: string;
  coordinates: Coordinate;
  story: string;
  category: 'ghost' | 'haunted-house' | 'creature' | 'other';
  photoUrl?: string;
  status: 'approved' | 'pending';
  serem_votes: number;
  biasa_votes: number;
  submittedBy: string; // user id
  submittedByName: string;
  createdAt: Timestamp;
}
