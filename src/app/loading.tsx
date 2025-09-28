import { GhostIcon } from '@/components/icons/ghost-icon';

export default function Loading() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-background text-foreground">
      <GhostIcon className="h-24 w-24 animate-pulse text-primary" />
      <p className="mt-4 font-headline text-2xl tracking-wider">
        Loading haunted map...
      </p>
    </div>
  );
}
