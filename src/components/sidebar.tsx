
"use client";

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Bell,
  Wrench,
  BarChart,
  Settings,
  CircleHelp,
  GitFork,
  Home,
  LogOut,
} from "lucide-react";
import { AletheiaAIIcon } from "./icons";
import { Separator } from "./ui/separator";
import { useAuth } from '@/context/auth-context';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';

const menuItems = [
    { icon: Home, label: "Home", href: "/home" },
    { icon: Bell, label: "Incident Management", href: "/incidents" },
    { icon: Wrench, label: "Automation", href: "/automation" },
    { icon: BarChart, label: "Analytics", href: "/analytics" },
    { icon: Settings, label: "Settings", href: "/settings" },
]

export function AppSidebar() {
  const { state } = useSidebar();
  const pathname = usePathname();
  const { currentUser, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
      await signOut();
      router.push('/login');
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <AletheiaAIIcon className="h-7 w-7 text-primary" />
            {state === 'expanded' && <h1 className="text-xl font-bold">Aletheia AI</h1>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
                <Link href={item.href} passHref>
                    <SidebarMenuButton
                        isActive={pathname === item.href}
                        tooltip={item.label}
                    >
                        <item.icon />
                        <span>{item.label}</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <Separator className="my-2" />
        {currentUser && (
            <div className="flex items-center gap-2 p-2">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={`https://picsum.photos/seed/${currentUser.uid}/100/100`} alt="User Avatar" data-ai-hint="profile picture" />
                    <AvatarFallback>{currentUser.email?.[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                {state === 'expanded' && (
                    <div className="flex flex-col truncate">
                        <span className="text-sm font-semibold truncate">{currentUser.email}</span>
                        <Button variant="link" size="sm" onClick={handleSignOut} className="h-auto p-0 justify-start text-muted-foreground hover:text-primary">
                            <LogOut className="mr-2 h-4 w-4"/>
                            Sign Out
                        </Button>
                    </div>
                )}
            </div>
        )}
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton>
                    <CircleHelp />
                    <span>Help & Support</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton>
                    <GitFork />
                    <span>Version 0.1.0</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
