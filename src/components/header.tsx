
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/context/auth-context";
import { Bell, Github } from "lucide-react";

export function Header() {
  const { currentUser } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden"/>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Toggle notifications</span>
        </Button>
        <Button variant="outline" size="icon" asChild>
          <a href="https://github.com/firebase/genkit/tree/main/examples/smart-ops" target="_blank">
            <Github className="h-4 w-4" />
          </a>
        </Button>
        {currentUser && (
          <Avatar className="h-9 w-9">
            <AvatarImage src={`https://picsum.photos/seed/${currentUser.uid}/100/100`} alt="User Avatar" data-ai-hint="profile picture" />
            <AvatarFallback>{currentUser.email?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
        )}
      </div>
    </header>
  );
}
