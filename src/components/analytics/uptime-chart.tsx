"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"

export const chartData = [
  { service: "payments-api", uptime: 99.98 },
  { service: "auth-service", uptime: 99.99 },
  { service: "frontend-app", uptime: 99.99 },
  { service: "database", uptime: 99.97 },
  { service: "user-profiles", uptime: 99.99 },
  { service: "inventory-svc", uptime: 99.96 },
]

const chartConfig = {
  uptime: {
    label: "Uptime %",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig

export function UptimeChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Uptime</CardTitle>
        <CardDescription>Last 30 Days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart
            accessibilityLayer
            data={chartData}
            layout="vertical"
            margin={{
              left: -20,
            }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis type="number" dataKey="uptime" hide />
            <Bar
              dataKey="uptime"
              layout="vertical"
              radius={4}
              fill="var(--color-uptime)"
              label={{ position: 'right', offset: 8, fill: 'hsl(var(--foreground))', formatter: (v: number) => `${v}%` }}
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel indicator="line" />}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          Overall system uptime: 99.98% <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing uptime for critical services
        </div>
      </CardFooter>
    </Card>
  )
}
