"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"

const chartData = [
  { month: "January", mttr: 186 },
  { month: "February", mttr: 305 },
  { month: "March", mttr: 237 },
  { month: "April", mttr: 173 },
  { month: "May", mttr: 209 },
  { month: "June", mttr: 214 },
]

const chartConfig = {
  mttr: {
    label: "MTTR (minutes)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export function MttrTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>MTTR Trend</CardTitle>
        <CardDescription>Mean Time to Resolution - Last 6 Months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis 
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar dataKey="mttr" fill="var(--color-mttr)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
