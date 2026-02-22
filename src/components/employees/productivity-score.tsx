'use client';

import { useEffect, useState, useTransition } from 'react';
import { getProductivityScore } from '@/lib/actions';
import type { ProductivityScoreOutput } from '@/ai/flows/ai-predictive-productivity-score';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Employee, Task } from '@/lib/types';

interface ProductivityScoreProps {
  employee: Employee;
  tasks: Task[];
}

const ScoreCircle = ({ score }: { score: number }) => {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  let colorClass = 'text-primary';
  if (score < 50) colorClass = 'text-red-500';
  else if (score < 80) colorClass = 'text-yellow-500';

  return (
    <div className="relative h-32 w-32">
      <svg className="h-full w-full" viewBox="0 0 100 100">
        <circle
          className="stroke-current text-card"
          strokeWidth="10"
          cx="50"
          cy="50"
          r="45"
          fill="transparent"
        ></circle>
        <circle
          className={cn('stroke-current transition-all duration-1000 ease-out', colorClass)}
          strokeWidth="10"
          strokeLinecap="round"
          cx="50"
          cy="50"
          r="45"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
        ></circle>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn('text-3xl font-bold', colorClass)}>{score}</span>
      </div>
    </div>
  );
};


export function ProductivityScore({ employee, tasks }: ProductivityScoreProps) {
  const [isPending, startTransition] = useTransition();
  const [scoreData, setScoreData] = useState<ProductivityScoreOutput | null>(null);

  useEffect(() => {
    if (tasks) {
        startTransition(async () => {
          const data = await getProductivityScore(employee, tasks);
          setScoreData(data);
        });
    }
  }, [employee, tasks]);

  if (isPending || !tasks) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
                <Skeleton className="h-32 w-32 rounded-full" />
                <div className="w-full space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
            </CardContent>
        </Card>
    )
  }

  if (!scoreData) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">AI Productivity Score</CardTitle>
                <CardDescription>Error generating productivity analysis.</CardDescription>
            </CardHeader>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">AI Productivity Score</CardTitle>
        <CardDescription>
          An AI-generated score based on task history and performance.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <ScoreCircle score={scoreData.productivityScore} />
        <div className="w-full space-y-4">
            <div>
                <h4 className="flex items-center gap-2 font-semibold text-foreground mb-2"><TrendingUp className="h-5 w-5 text-primary" />Score Analysis</h4>
                <p className="text-sm text-muted-foreground">{scoreData.scoreExplanation}</p>
            </div>
            <div>
                <h4 className="flex items-center gap-2 font-semibold text-foreground mb-2"><Lightbulb className="h-5 w-5 text-accent" />Suggestions for Improvement</h4>
                <p className="text-sm text-muted-foreground">{scoreData.suggestionsForImprovement}</p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
