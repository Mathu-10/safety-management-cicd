import React, { useState, useEffect } from 'react';
import { History, Search, Filter, ShieldAlert, Clock, User, Terminal } from 'lucide-react';
import { auditLogService } from '../../services/adminService';
import { AuditLog } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');
  const [action, setAction] = useState('');

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await auditLogService.getAuditLogs({
        search: search || undefined,
        entity_type: entityType || undefined,
        action: action || undefined,
        limit: 100,
      });
      setLogs(data);
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [entityType, action]);

  const columns: Column<AuditLog>[] = [
    {
      header: 'Timestamp',
      render: (log) => (
        <span className="text-2xs text-slate-500 font-mono">
          {new Date(log.created_at).toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Action',
      render: (log) => {
        let variant: 'primary' | 'success' | 'danger' | 'warning' | 'neutral' = 'neutral';
        if (log.action.includes('CREATE')) variant = 'success';
        if (log.action.includes('UPDATE') || log.action.includes('STATUS')) variant = 'primary';
        if (log.action.includes('DELETE')) variant = 'danger';
        if (log.action.includes('LOGIN')) variant = 'warning';

        return <Badge variant={variant}>{log.action}</Badge>;
      },
    },
    {
      header: 'Entity Type & ID',
      render: (log) => (
        <div className="text-xs font-semibold text-slate-800">
          {log.entity_type} {log.entity_id ? `(#${log.entity_id})` : ''}
        </div>
      ),
    },
    {
      header: 'Details & Event Log',
      render: (log) => (
        <p className="text-xs text-slate-600 max-w-md truncate">{log.details}</p>
      ),
    },
    {
      header: 'User Account',
      render: (log) => (
        <div className="text-2xs text-slate-600">
          <span className="font-semibold text-slate-800">{log.user_email || 'System'}</span>
          {log.ip_address && <p className="text-3xs text-slate-400 font-mono">{log.ip_address}</p>}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">System Audit Trail</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable event log tracking all creations, modifications, status transitions, and user logins.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            placeholder="Search details or user email..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchLogs()}
          />

          <Select
            options={[
              { value: '', label: 'All Entity Types' },
              { value: 'Hazard', label: 'Hazard Reports' },
              { value: 'Incident', label: 'Incidents' },
              { value: 'TrainingRecord', label: 'Training Records' },
              { value: 'Action', label: 'Corrective Actions' },
              { value: 'Employee', label: 'Employees' },
              { value: 'Department', label: 'Departments' },
              { value: 'User', label: 'User Accounts' },
            ]}
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
          />

          <Select
            options={[
              { value: '', label: 'All Actions' },
              { value: 'CREATE', label: 'CREATE' },
              { value: 'UPDATE', label: 'UPDATE' },
              { value: 'STATUS_CHANGE', label: 'STATUS_CHANGE' },
              { value: 'COMPLETE_TRAINING', label: 'COMPLETE_TRAINING' },
              { value: 'LOGIN', label: 'LOGIN' },
              { value: 'DELETE', label: 'DELETE' },
            ]}
            value={action}
            onChange={(e) => setAction(e.target.value)}
          />
        </div>
      </Card>

      <Table
        columns={columns}
        data={logs}
        keyExtractor={(l) => l.id}
        isLoading={isLoading}
      />
    </div>
  );
};
