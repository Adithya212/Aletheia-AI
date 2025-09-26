
"use client";

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AletheiaAIIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleNavigation = (path: string) => {
    startTransition(() => {
      router.push(path);
    });
  };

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
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <Button 
                size="lg"
                onClick={() => handleNavigation('/signup')}
                disabled={isPending}
            >
                {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Get Started
            </Button>
            <Button 
                size="lg" 
                variant="outline"
                onClick={() => handleNavigation('/login')}
                disabled={isPending}
            >
                Login
            </Button>
        </div>
      </div>
    </div>
  );
}
