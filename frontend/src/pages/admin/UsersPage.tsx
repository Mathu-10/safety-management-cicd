import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, Search, Shield, User as UserIcon, Lock, Mail, Edit, Trash2 } from 'lucide-react';
import { userService } from '../../services/adminService';
import { User } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userRole, setUserRole] = useState('employee');
  const [isActive, setIsActive] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const data = await userService.getUsers({
        search: search || undefined,
        role: role || undefined,
      });
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role]);

  const handleOpenModal = (u?: User) => {
    if (u) {
      setEditingUser(u);
      setFullName(u.full_name);
      setEmail(u.email);
      setPassword('');
      setUserRole(u.role);
      setIsActive(u.is_active);
    } else {
      setEditingUser(null);
      setFullName('');
      setEmail('');
      setPassword('Password123!');
      setUserRole('employee');
      setIsActive(true);
    }
    setError(null);
    setIsModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) {
      setError('Please provide full name and email.');
      return;
    }

    setModalLoading(true);
    setError(null);

    try {
      if (editingUser) {
        await userService.updateUser(editingUser.id, {
          full_name: fullName,
          email,
          role: userRole,
          is_active: isActive,
          password: password || undefined,
        });
      } else {
        await userService.createUser({
          full_name: fullName,
          email,
          role: userRole,
          is_active: isActive,
          password,
        });
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save user.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to deactivate and remove this user account?')) {
      try {
        await userService.deleteUser(id);
        fetchUsers();
      } catch (err: any) {
        alert(err.response?.data?.detail || 'Failed to delete user.');
      }
    }
  };

  const columns: Column<User>[] = [
    {
      header: 'User & Email',
      render: (u) => (
        <div>
          <p className="font-semibold text-slate-900 text-xs">{u.full_name}</p>
          <p className="text-2xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      header: 'System Role',
      render: (u) => {
        const roleVariant = u.role === 'admin' ? 'primary' : u.role === 'safety_officer' ? 'warning' : 'neutral';
        return (
          <Badge variant={roleVariant} className="capitalize">
            {u.role === 'safety_officer' ? 'Safety Officer' : u.role}
          </Badge>
        );
      },
    },
    {
      header: 'Department / Profile',
      render: (u) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{u.department_name || 'Unassigned'}</p>
          <p className="text-3xs text-slate-400">{u.job_title || 'N/A'}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (u) => (
        <Badge variant={u.is_active ? 'success' : 'danger'}>
          {u.is_active ? 'Active' : 'Deactivated'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (u) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button size="sm" variant="outline" onClick={() => handleOpenModal(u)}>
            <Edit className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            onClick={() => handleDelete(u.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">User Accounts & RBAC</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage system access, RBAC permissions, and authentication credentials.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => handleOpenModal()}
        >
          Add User Account
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input
              placeholder="Search users by name or email..."
              leftIcon={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
            />
          </div>

          <Select
            options={[
              { value: '', label: 'All Roles' },
              { value: 'admin', label: 'Administrator' },
              { value: 'safety_officer', label: 'Safety Officer' },
              { value: 'employee', label: 'Employee' },
            ]}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
      </Card>

      <Table
        columns={columns}
        data={users}
        keyExtractor={(u) => u.id}
        isLoading={isLoading}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Edit User Account' : 'Create User Account'}
        subtitle="Configure user credentials and access level."
        maxWidth="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)} disabled={modalLoading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveUser} isLoading={modalLoading}>
              {editingUser ? 'Update User' : 'Create User'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
              {error}
            </div>
          )}

          <Input
            label="Full Name"
            placeholder="Sarah Connor"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="user@safetrack.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="System Role"
              options={[
                { value: 'employee', label: 'Employee' },
                { value: 'safety_officer', label: 'Safety Officer' },
                { value: 'admin', label: 'Admin' },
              ]}
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              required
            />

            <Select
              label="Account Status"
              options={[
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Deactivated' },
              ]}
              value={String(isActive)}
              onChange={(e) => setIsActive(e.target.value === 'true')}
            />
          </div>

          <Input
            label={editingUser ? 'Reset Password (Optional)' : 'Initial Password'}
            type="text"
            placeholder={editingUser ? 'Leave blank to keep current' : 'Password123!'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!editingUser}
          />
        </form>
      </Modal>
    </div>
  );
};
