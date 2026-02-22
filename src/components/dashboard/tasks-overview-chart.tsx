'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import type { Task } from '@/lib/types';

interface TasksOverviewChartProps {
  tasks: Task[];
}

const chartConfig = {
  tasks: {
    label: 'Tasks',
  },
  assigned: {
    label: 'Assigned',
    color: 'hsl(var(--chart-3))',
  },
  inProgress: {
    label: 'In Progress',
    color: 'hsl(var(--chart-4))',
  },
  completed: {
    label: 'Completed',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

export function TasksOverviewChart({ tasks }: TasksOverviewChartProps) {
  const data = [
    {
      status: 'Assigned',
      count: tasks.filter((t) => t.status === 'Assigned').length,
    },
    {
      status: 'In Progress',
      count: tasks.filter((t) => t.status === 'In Progress').length,
    },
    {
      status: 'Completed',
      count: tasks.filter((t) => t.status === 'Completed').length,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className='font-headline'>Tasks Overview</CardTitle>
        <CardDescription>
          A summary of all tasks by their current status.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <BarChart accessibilityLayer data={data} margin={{ top: 20 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="status"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis allowDecimals={false} />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar
              dataKey="count"
              name="Tasks"
              radius={8}
              fill="var(--color-completed)"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
