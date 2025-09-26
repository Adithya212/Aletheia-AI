"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Bot, Timer, DollarSign, ShieldCheck, AlertCircle } from "lucide-react";

const stats = [
    { title: "MTTR Reduction", value: "18%", icon: Timer, color: "text-green-500" },
    { title: "Automated Incidents", value: "56", icon: Bot, color: "text-blue-500" },
    { title: "System Uptime", value: "99.98%", icon: TrendingUp, color: "text-green-500" },
    { title: "Automation Success", value: "94%", icon: ShieldCheck, color: "text-green-500" },
    { title: "Critical Incidents", value: "3", icon: AlertCircle, color: "text-red-500" },
    { title: "Est. Savings", value: "$14,820", icon: DollarSign, color: "text-green-500" },
]

export function StatsGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-6">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 text-muted-foreground`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              vs. last month
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
