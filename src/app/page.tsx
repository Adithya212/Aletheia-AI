
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AletheiaAIIcon } from '@/components/icons';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/home');
    }, 3000); // 3-second delay before redirecting

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
      <div className="flex animate-in fade-in-50 duration-1000 flex-col items-center justify-center gap-6">
        <AletheiaAIIcon className="h-24 w-24 text-primary" />
        <div className="text-center">
            <h1 className="text-5xl font-bold tracking-tight text-primary">
                Aletheia AI
            </h1>
            <p className="mt-4 text-lg font-semibold text-muted-foreground">
                Redefining uptime: Zero toil, full automation, continuous stability.
            </p>
        </div>
      </div>
    </div>
  );
}
