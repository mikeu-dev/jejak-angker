'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GhostIcon } from '@/components/icons/ghost-icon';

export default function LoginPage() {
  const { user, signInWithGoogle, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/submit');
    }
  }, [user, router]);

  if (loading || user) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <GhostIcon className="h-24 w-24 animate-pulse text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <GhostIcon className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl">Join the Hunt</CardTitle>
          <CardDescription>
            Log in to submit haunted locations and share your stories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={signInWithGoogle}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Login with Google'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
