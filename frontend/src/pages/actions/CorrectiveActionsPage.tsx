import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckSquare,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Calendar,
  User as UserIcon,
  Edit
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { actionService, ActionFilterParams } from '../../services/actionService';
import { CorrectiveAction } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge, SeverityBadge, StatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Card } from '../../components/common/Card';
import { ActionFormModal, ActionStatusModal } from '../../components/actions/ActionModals';

export const CorrectiveActionsPage: React.FC = () => {
  const { user, hasRole } = useAuth();
  const [searchParams] = useSearchParams();

  const [actions, setActions] = useState<CorrectiveAction[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(() => searchParams.get('status') || '');
  const [priority, setPriority] = useState('');
  const [myActionsOnly, setMyActionsOnly] = useState(false);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<CorrectiveAction | null>(null);

  const canManage = hasRole(['admin', 'safety_officer']);

  const fetchActions = async () => {
    setIsLoading(true);
    try {
      const params: ActionFilterParams = {
        search: search || undefined,
        status: status || undefined,
        priority: priority || undefined,
        my_actions_only: myActionsOnly || (!canManage),
        page,
        page_size: 10,
      };

      const res = await actionService.getActions(params);
      setActions(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Error fetching actions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActions();
  }, [page, status, priority, myActionsOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchActions();
  };

  const columns: Column<CorrectiveAction>[] = [
    {
      header: 'Action Ref & Title',
      render: (act) => (
        <div className="max-w-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-2xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
              {act.action_code}
            </span>
            {act.hazard_code && (
              <span className="text-3xs text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                {act.hazard_code}
              </span>
            )}
            {act.incident_code && (
              <span className="text-3xs text-rose-700 bg-rose-50 px-1 py-0.2 rounded border border-rose-200">
                {act.incident_code}
              </span>
            )}
          </div>
          <p className="font-semibold text-slate-900 text-xs mt-1 truncate">{act.title}</p>
          <p className="text-2xs text-slate-500 line-clamp-1">{act.description}</p>
        </div>
      ),
    },
    {
      header: 'Priority',
      render: (act) => <SeverityBadge severity={act.priority} />,
    },
    {
      header: 'Status',
      render: (act) => <StatusBadge status={act.status} />,
    },
    {
      header: 'Assignee / Creator',
      render: (act) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{act.assigned_to_name || 'Unassigned'}</p>
          <p className="text-2xs text-slate-400">By: {act.assigned_by_name}</p>
        </div>
      ),
    },
    {
      header: 'Due Date',
      render: (act) => (
        <div className="text-xs">
          <p className={`font-semibold ${act.is_overdue && act.status !== 'Completed' ? 'text-rose-600' : 'text-slate-800'}`}>
            {new Date(act.due_date).toLocaleDateString()}
          </p>
          {act.completed_at ? (
            <p className="text-3xs text-emerald-600 font-medium">
              Done: {new Date(act.completed_at).toLocaleDateString()}
            </p>
          ) : act.is_overdue ? (
            <span className="text-3xs font-bold text-rose-600">OVERDUE</span>
          ) : null}
        </div>
      ),
    },
    {
      header: 'Action',
      className: 'text-right',
      render: (act) => (
        <div className="flex items-center justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedAction(act);
              setIsStatusModalOpen(true);
            }}
          >
            <Edit className="h-3.5 w-3.5 mr-1" />
            Update
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Corrective & Preventive Actions (CAPA)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track safety remediation tasks, engineering modifications, and due date compliance.
          </p>
        </div>
        {canManage && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsFormModalOpen(true)}
          >
            Create Action
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2">
              <Input
                placeholder="Search actions, descriptions, code..."
                leftIcon={<Search className="h-4 w-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'Pending', label: 'Pending' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Completed', label: 'Completed' },
                { value: 'Overdue', label: 'Overdue Items' },
              ]}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            />

            <Select
              options={[
                { value: '', label: 'All Priorities' },
                { value: 'Critical', label: 'Critical' },
                { value: 'High', label: 'High' },
                { value: 'Medium', label: 'Medium' },
                { value: 'Low', label: 'Low' },
              ]}
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-4">
              {canManage && (
                <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={myActionsOnly}
                    onChange={(e) => {
                      setMyActionsOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Show Only Actions Assigned to Me
                </label>
              )}
            </div>

            <Button type="submit" size="sm" variant="secondary">
              Apply Filters
            </Button>
          </div>
        </form>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        data={actions}
        keyExtractor={(a) => a.id}
        isLoading={isLoading}
        pagination={{
          currentPage: page,
          totalPages,
          totalItems: total,
          pageSize: 10,
          onPageChange: setPage,
        }}
      />

      {/* Modals */}
      <ActionFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={fetchActions}
      />

      <ActionStatusModal
        action={selectedAction}
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false);
          setSelectedAction(null);
        }}
        onSuccess={fetchActions}
      />
    </div>
  );
};
