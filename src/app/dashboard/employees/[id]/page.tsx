'use client';
import { notFound, useParams } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { EmployeeProfileCard } from '@/components/employees/employee-profile-card';
import { EmployeeTasksList } from '@/components/employees/employee-tasks-list';
import { ProductivityScore } from '@/components/employees/productivity-score';
import { SkillGapAnalysis } from '@/components/employees/skill-gap-analysis';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useOrganization } from '@/context/organization-context';
import { doc, collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { Employee, Task } from '@/lib/types';

// Mock role requirements - in a real app this would come from a DB
const ROLE_REQUIREMENTS: Record<string, string[]> = {
    'Lead Designer': ['UI/UX Design', 'Figma', 'Prototyping', 'User Research', 'HTML/CSS', 'Leadership', 'Project Management'],
    'Senior Backend Engineer': ['Node.js', 'PostgreSQL', 'System Architecture', 'API Design', 'Go', 'Microservices', 'AWS'],
    'Content Strategist': ['Copywriting', 'SEO', 'Content Marketing', 'Analytics', 'Social Media Strategy'],
    'Frontend Engineer': ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'GraphQL', 'State Management'],
    'DevOps Engineer': ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Ansible', 'Python'],
    'Office Manager': ['Event Planning', 'Budgeting', 'Vendor Management', 'Office Administration'],
    'Junior Frontend Developer': ['HTML/CSS', 'JavaScript', 'React', 'Git', 'CSS Frameworks'],
    'Product Manager': ['Agile', 'Roadmapping', 'User Stories', 'JIRA', 'Market Analysis', 'A/B Testing'],
    'New Employee': [],
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const firestore = useFirestore();
  const { organization } = useOrganization();

  const employeeRef = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return doc(firestore, `organizations/${organization.id}/employees/${id}`);
  }, [firestore, organization, id]);
  const { data: employee, isLoading: employeeLoading } = useDoc<Employee>(employeeRef);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !organization || !employee) return null;
    // Query tasks using the employee's Firebase Auth UID for consistency with security rules
    return query(collection(firestore, `organizations/${organization.id}/tasks`), where('assignedToEmployeeFirebaseUid', '==', employee.employeeFirebaseUid));
  }, [firestore, organization, employee]);
  const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);

  if (employeeLoading) {
      return (
          <div className="flex flex-1 flex-col">
            <AppHeader title="Employee Profile" />
            <main className="flex-1 space-y-4 p-4 md:p-8">
                <Skeleton className="h-screen w-full" />
            </main>
          </div>
      )
  }

  if (!employee) {
    notFound();
  }

  const roleRequirements = ROLE_REQUIREMENTS[employee.role] || [];

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Employee Profile" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3 space-y-4">
                <EmployeeProfileCard employee={employee} />
            </div>
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                    <ProductivityScore employee={employee} tasks={tasks || []} />
                    <SkillGapAnalysis employee={employee} roleRequirements={roleRequirements} />
                </div>
                <EmployeeTasksList tasks={tasks || []} />
            </div>
        </div>
      </main>
    </div>
  );
}
