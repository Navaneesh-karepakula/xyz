import { getEmployees } from '@/lib/data';
import { AppHeader } from '@/components/app-header';
import { EmployeesTable } from '@/components/employees/employees-table';

export default async function EmployeesPage() {
  const employees = await getEmployees();
  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Employees" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <EmployeesTable employees={employees} />
      </main>
    </div>
  );
}
