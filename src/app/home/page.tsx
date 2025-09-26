
"use client";

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AletheiaAIIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LandingPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleNavigation = (path: string) => {
    startTransition(() => {
      router.push(path);
    });
  };

  return (
    <div className={cn(
        "flex h-screen w-full flex-col items-center justify-center bg-gradient-to-br from-background via-blue-50/50 to-background animated-gradient"
    )}>
      <div className="flex flex-col items-center justify-center gap-6">
        <div className="animate-in fade-in slide-in-from-bottom-12 duration-500 delay-200">
            <AletheiaAIIcon className="h-24 w-24 text-primary" />
        </div>
        <div className="text-center animate-in fade-in slide-in-from-bottom-12 duration-500 delay-400">
            <h1 className="text-5xl font-bold tracking-tight text-primary">
                Aletheia AI
            </h1>
            <p className="mt-4 text-lg font-semibold text-muted-foreground">
                Redefining uptime: Zero toil, full automation, continuous stability.
            </p>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-12 duration-500 delay-600">
            <Button 
                size="lg"
                onClick={() => handleNavigation('/login')}
                disabled={isPending}
                className="transition-transform duration-300 ease-in-out hover:scale-105"
            >
                {isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Get Started
            </Button>
        </div>
      </div>
    </div>
  );
}
