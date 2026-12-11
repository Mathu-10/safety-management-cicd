import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Mail, Phone, Building2, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { employeeService, departmentService } from '../../services/adminService';
import { Employee, Department } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Card } from '../../components/common/Card';
import { EmployeeModal } from '../../components/admin/AdminModals';

export const EmployeesPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [status, setStatus] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const data = await employeeService.getEmployees({
        search: search || undefined,
        department_id: departmentId ? Number(departmentId) : undefined,
        status: status || undefined,
      });
      setEmployees(data);
    } catch (err) {
      console.error('Error loading employees:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(console.error);
    fetchEmployees();
  }, [departmentId, status]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to remove this employee record?')) {
      try {
        await employeeService.deleteEmployee(id);
        fetchEmployees();
      } catch (err) {
        alert('Failed to delete employee.');
      }
    }
  };

  const columns: Column<Employee>[] = [
    {
      header: 'Employee Name & ID',
      render: (e) => (
        <div>
          <p className="font-semibold text-slate-900 text-xs">
            {e.first_name} {e.last_name}
          </p>
          <span className="font-mono text-2xs text-blue-600 bg-blue-50 px-1 py-0.2 rounded border border-blue-200">
            {e.employee_code}
          </span>
        </div>
      ),
    },
    {
      header: 'Department & Role',
      render: (e) => (
        <div>
          <p className="font-medium text-slate-800 text-xs">{e.job_title}</p>
          <p className="text-2xs text-slate-500">{e.department_name}</p>
        </div>
      ),
    },
    {
      header: 'Contact Info',
      render: (e) => (
        <div className="text-2xs text-slate-600 space-y-0.5">
          <p className="flex items-center gap-1">
            <Mail className="h-3 w-3 text-slate-400" /> {e.email}
          </p>
          {e.phone && (
            <p className="flex items-center gap-1">
              <Phone className="h-3 w-3 text-slate-400" /> {e.phone}
            </p>
          )}
        </div>
      ),
    },
    {
      header: 'Training Score',
      render: (e) => (
        <div className="text-xs">
          <span className="font-bold text-emerald-600">{e.training_compliance_rate}%</span>
          <p className="text-3xs text-slate-400">
            {e.completed_trainings} done, {e.pending_trainings} pending
          </p>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (e) => (
        <Badge variant={e.status === 'Active' ? 'success' : 'secondary'}>
          {e.status}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (e) => (
        <div className="flex items-center justify-end gap-1.5">
          {isAdmin && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSelectedEmployee(e);
                  setIsModalOpen(true);
                }}
              >
                <Edit className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                onClick={() => handleDelete(e.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Employee Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage organization staff, job assignments, and safety record linkages.
          </p>
        </div>
        {isAdmin && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setSelectedEmployee(null);
              setIsModalOpen(true);
            }}
          >
            Add Employee
          </Button>
        )}
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            placeholder="Search by name, email, or code..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchEmployees()}
          />

          <Select
            placeholder="All Departments"
            options={[{ value: '', label: 'All Departments' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]}
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value ? Number(e.target.value) : '')}
          />

          <Select
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'Active', label: 'Active' },
              { value: 'On Leave', label: 'On Leave' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
      </Card>

      <Table
        columns={columns}
        data={employees}
        keyExtractor={(e) => e.id}
        isLoading={isLoading}
      />

      <EmployeeModal
        employee={selectedEmployee}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedEmployee(null);
        }}
        onSuccess={fetchEmployees}
      />
    </div>
  );
};
