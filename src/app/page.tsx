import { InteractiveMap } from '@/components/interactive-map';
import { getApprovedLocations } from '@/lib/firebase-actions';

export default async function Home() {
  const locations = await getApprovedLocations();

  return (
    <div className="h-[calc(100vh-4rem)] w-full">
      <InteractiveMap initialLocations={locations} />
    </div>
  );
}
