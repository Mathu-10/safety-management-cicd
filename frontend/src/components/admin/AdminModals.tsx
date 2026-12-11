import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { departmentService, employeeService, userService } from '../../services/adminService';
import { Department, Employee, User } from '../../types';

// 1. Department Modal
export const DepartmentModal: React.FC<{
  department?: Department | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ department, isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [headName, setHeadName] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (department && isOpen) {
      setName(department.name);
      setCode(department.code);
      setDescription(department.description || '');
      setHeadName(department.head_name || '');
      setLocation(department.location || '');
    } else if (isOpen) {
      setName('');
      setCode('');
      setDescription('');
      setHeadName('');
      setLocation('');
    }
  }, [department, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) {
      setError('Please provide department name and code.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload = {
        name,
        code: code.toUpperCase(),
        description: description || undefined,
        head_name: headName || undefined,
        location: location || undefined,
      };

      if (department) {
        await departmentService.updateDepartment(department.id, payload);
      } else {
        await departmentService.createDepartment(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save department.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={department ? 'Edit Department' : 'Create Department'}
      subtitle="Define organizational unit, location, and department head."
      maxWidth="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            {department ? 'Update Department' : 'Create Department'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
            {error}
          </div>
        )}

        <Input
          label="Department Name"
          placeholder="e.g. Chemical Processing & Lab"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Department Code"
            placeholder="e.g. CHEM"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
          />

          <Input
            label="Facility / Floor Location"
            placeholder="e.g. Facility B - Zone 3"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <Input
          label="Department Head / EHS Lead"
          placeholder="e.g. Dr. Elena Rostova"
          value={headName}
          onChange={(e) => setHeadName(e.target.value)}
        />

        <Textarea
          label="Description & Scope"
          placeholder="Operations, hazard profile, and facility responsibilities..."
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </form>
    </Modal>
  );
};

// 2. Employee Modal
export const EmployeeModal: React.FC<{
  employee?: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ employee, isOpen, onClose, onSuccess }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [hireDate, setHireDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'Active' | 'On Leave' | 'Inactive'>('Active');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [createUserAccount, setCreateUserAccount] = useState(true);
  const [userRole, setUserRole] = useState('employee');
  const [password, setPassword] = useState('Password123!');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      departmentService.getDepartments().then(setDepartments).catch(console.error);
    }
    if (employee && isOpen) {
      setFirstName(employee.first_name);
      setLastName(employee.last_name);
      setEmail(employee.email);
      setPhone(employee.phone || '');
      setJobTitle(employee.job_title);
      setDepartmentId(employee.department_id);
      setHireDate(employee.hire_date || '');
      setStatus(employee.status);
      setEmergencyContact(employee.emergency_contact || '');
      setCreateUserAccount(false);
    } else if (isOpen) {
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setJobTitle('');
      setDepartmentId('');
      setEmergencyContact('');
      setCreateUserAccount(true);
    }
  }, [employee, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !jobTitle || !departmentId) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: any = {
        first_name: firstName,
        last_name: lastName,
        email,
        phone: phone || undefined,
        job_title: jobTitle,
        department_id: Number(departmentId),
        hire_date: hireDate || undefined,
        status,
        emergency_contact: emergencyContact || undefined,
      };

      if (employee) {
        await employeeService.updateEmployee(employee.id, payload);
      } else {
        payload.create_user_account = createUserAccount;
        payload.role = userRole;
        payload.password = password;
        await employeeService.createEmployee(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save employee profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={employee ? 'Edit Employee Profile' : 'Add New Employee'}
      subtitle="Manage workforce records, department assignments, and safety tracking."
      maxWidth="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            {employee ? 'Save Changes' : 'Create Employee'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="First Name"
            placeholder="John"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <Input
            label="Last Name"
            placeholder="Doe"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Work Email"
            type="email"
            placeholder="john.doe@safetrack.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Phone Number"
            placeholder="+1 (555) 000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Job Title / Role"
            placeholder="e.g. Chemical Handler"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            required
          />

          <Select
            label="Department"
            placeholder="Select Department"
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value ? Number(e.target.value) : '')}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Hire Date"
            type="date"
            value={hireDate}
            onChange={(e) => setHireDate(e.target.value)}
          />

          <Select
            label="Employment Status"
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'On Leave', label: 'On Leave' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            required
          />
        </div>

        <Input
          label="Emergency Contact Info"
          placeholder="Name and Phone Number"
          value={emergencyContact}
          onChange={(e) => setEmergencyContact(e.target.value)}
        />

        {!employee && (
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="createAcc"
                checked={createUserAccount}
                onChange={(e) => setCreateUserAccount(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="createAcc" className="text-xs font-semibold text-slate-800 cursor-pointer">
                Create linked user login account for SafeTrack portal
              </label>
            </div>

            {createUserAccount && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Select
                  label="System Role"
                  options={[
                    { value: 'employee', label: 'Employee (Standard Portal)' },
                    { value: 'safety_officer', label: 'Safety Officer (Manage Reports)' },
                    { value: 'admin', label: 'Administrator (Full Access)' },
                  ]}
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                />
                <Input
                  label="Initial Password"
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
};
