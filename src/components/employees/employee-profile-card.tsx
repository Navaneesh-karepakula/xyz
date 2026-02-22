import type { Employee } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Briefcase, Users, CheckCircle, XCircle } from "lucide-react";

interface EmployeeProfileCardProps {
    employee: Employee;
}

export function EmployeeProfileCard({ employee }: EmployeeProfileCardProps) {
    return (
        <Card>
            <CardHeader className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24 mb-4 border-4 border-primary">
                    <AvatarImage src={employee.avatarUrl} alt={employee.name} data-ai-hint="person face" />
                    <AvatarFallback>{employee.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <CardTitle className="font-headline text-2xl">{employee.name}</CardTitle>
                <CardDescription>{employee.role}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4" />
                        <a href={`mailto:${employee.email}`} className="text-foreground hover:underline">
                            {employee.email}
                        </a>
                    </div>
                    <div className="flex items-center gap-3">
                        <Briefcase className="h-4 w-4" />
                        <span>{employee.department}</span>
                    </div>
                     <div className="flex items-center gap-3">
                        {employee.availability ? (
                           <CheckCircle className="h-4 w-4 text-green-500" /> 
                        ) : (
                           <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span>{employee.availability ? 'Available for new tasks' : 'Currently busy'}</span>
                    </div>
                </div>

                <div className="mt-6">
                    <h4 className="font-semibold text-foreground mb-3">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                        {employee.skills.map(skill => (
                            <Badge key={skill} variant="default">{skill}</Badge>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
