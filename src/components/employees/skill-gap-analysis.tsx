'use client';

import { useEffect, useState, useTransition } from 'react';
import { getSkillGapAnalysis } from '@/lib/actions';
import type { SkillGapAnalysisOutput } from '@/ai/flows/ai-skill-gap-analysis';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Puzzle } from 'lucide-react';
import type { Employee } from '@/lib/types';

interface SkillGapAnalysisProps {
  employee: Employee;
  roleRequirements: string[];
}

export function SkillGapAnalysis({ employee, roleRequirements }: SkillGapAnalysisProps) {
  const [isPending, startTransition] = useTransition();
  const [analysisData, setAnalysisData] = useState<SkillGapAnalysisOutput | null>(null);

  useEffect(() => {
    startTransition(async () => {
      const data = await getSkillGapAnalysis(employee, roleRequirements);
      setAnalysisData(data);
    });
  }, [employee, roleRequirements]);

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-8 w-1/4" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </CardContent>
      </Card>
    );
  }

  if (!analysisData) {
    return (
      <Card>
        <CardHeader>
            <CardTitle className="font-headline">AI Skill Gap Analysis</CardTitle>
            <CardDescription>Error generating skill gap analysis.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">AI Skill Gap Analysis</CardTitle>
        <CardDescription>
          Identifies skill gaps based on role requirements.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="flex items-center gap-2 font-semibold text-foreground mb-2">
            <Puzzle className="h-5 w-5 text-destructive" />
            Missing Skills
          </h4>
          {analysisData.missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysisData.missingSkills.map((skill) => (
                <Badge key={skill} variant="destructive">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No skill gaps detected. Great job!</p>
          )}
        </div>
        <div>
          <h4 className="flex items-center gap-2 font-semibold text-foreground mb-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Development Analysis
          </h4>
          <p className="text-sm text-muted-foreground">{analysisData.analysis}</p>
        </div>
      </CardContent>
    </Card>
  );
}
