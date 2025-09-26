
"use client";

import { usePathname } from 'next/navigation';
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
  LayoutDashboard,
  Bell,
  Wrench,
  BarChart,
  Settings,
  CircleHelp,
  GitFork,
  Home,
} from "lucide-react";
import { SmartOpsIcon } from "./icons";
import { Separator } from "./ui/separator";

const menuItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Bell, label: "Incident Management", href: "/incidents" },
    { icon: Wrench, label: "Automation", href: "/automation" },
    { icon: BarChart, label: "Analytics", href: "/analytics" },
    { icon: Settings, label: "Settings", href: "/settings" },
]

export function AppSidebar() {
  const { state } = useSidebar();
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <SmartOpsIcon className="h-7 w-7 text-primary" />
            {state === 'expanded' && <h1 className="text-xl font-bold">SmartOps</h1>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
                <Link href={item.href} passHref>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname === item.href}
                        tooltip={item.label}
                    >
                        <a>
                            <item.icon />
                            <span>{item.label}</span>
                        </a>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <Separator className="my-2" />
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
