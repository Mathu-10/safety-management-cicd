import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Layers,
  MapPin,
  Calendar,
  User as UserIcon,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { hazardService, HazardFilterParams } from '../../services/hazardService';
import { departmentService } from '../../services/adminService';
import { HazardReport, Department } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge, SeverityBadge, StatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { HazardFormModal } from '../../components/hazards/HazardFormModal';
import { HazardStatusModal } from '../../components/hazards/HazardStatusModal';
import { ActionFormModal } from '../../components/actions/ActionModals';

export const HazardsListPage: React.FC = () => {
  const { user, hasRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [hazards, setHazards] = useState<HazardReport[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState(() => searchParams.get('severity') || '');
  const [status, setStatus] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [myReportsOnly, setMyReportsOnly] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Modals & Drawers
  const [isFormModalOpen, setIsFormModalOpen] = useState(() => searchParams.get('action') === 'new');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [selectedHazard, setSelectedHazard] = useState<HazardReport | null>(null);
  const [detailHazard, setDetailHazard] = useState<HazardReport | null>(null);

  const canManage = hasRole(['admin', 'safety_officer']);

  const fetchHazards = async () => {
    setIsLoading(true);
    try {
      const params: HazardFilterParams = {
        search: search || undefined,
        category: category || undefined,
        severity: severity || undefined,
        status: status || undefined,
        department_id: departmentId ? Number(departmentId) : undefined,
        my_reports_only: myReportsOnly,
        page,
        page_size: 10,
      };

      const res = await hazardService.getHazards(params);
      setHazards(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Error loading hazards:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(console.error);
  }, []);

  useEffect(() => {
    fetchHazards();
  }, [page, category, severity, status, departmentId, myReportsOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHazards();
  };

  const columns: Column<HazardReport>[] = [
    {
      header: 'Hazard Ref & Title',
      render: (h) => (
        <div className="max-w-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-2xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
              {h.hazard_code}
            </span>
            <span className="text-2xs text-slate-400">
              {new Date(h.reported_at).toLocaleDateString()}
            </span>
          </div>
          <p className="font-semibold text-slate-900 text-xs mt-1 truncate">{h.title}</p>
          <p className="text-2xs text-slate-500 truncate">{h.category}</p>
        </div>
      ),
    },
    {
      header: 'Location & Dept',
      render: (h) => (
        <div>
          <p className="font-medium text-slate-800 text-xs flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-400" />
            {h.location}
          </p>
          <p className="text-2xs text-slate-500">{h.department_name || 'General Facility'}</p>
        </div>
      ),
    },
    {
      header: 'Severity',
      render: (h) => <SeverityBadge severity={h.severity} />,
    },
    {
      header: 'Status',
      render: (h) => <StatusBadge status={h.status} />,
    },
    {
      header: 'Reported By / Officer',
      render: (h) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{h.reported_by_name}</p>
          <p className="text-2xs text-slate-500">
            {h.assigned_to_name ? `Assigned: ${h.assigned_to_name}` : 'Unassigned'}
          </p>
        </div>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (h) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDetailHazard(h)}
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </Button>

          {canManage && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedHazard(h);
                setIsStatusModalOpen(true);
              }}
              title="Update Status"
            >
              <Edit className="h-3.5 w-3.5 mr-1" />
              Status
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Hazard Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Identify, log, and track resolution of workplace safety hazards.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setIsFormModalOpen(true)}
        >
          Report New Hazard
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <Input
                placeholder="Search by title, ref code, or location..."
                leftIcon={<Search className="h-4 w-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              options={[
                { value: '', label: 'All Categories' },
                { value: 'Slip/Trip/Fall', label: 'Slip/Trip/Fall' },
                { value: 'Chemical', label: 'Chemical Hazard' },
                { value: 'Electrical', label: 'Electrical Hazard' },
                { value: 'Fire Safety', label: 'Fire Safety' },
                { value: 'Machinery', label: 'Machinery Guarding' },
                { value: 'Ergonomic', label: 'Ergonomic' },
                { value: 'Biological', label: 'Biological' },
                { value: 'Environmental', label: 'Environmental' },
              ]}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            />

            <Select
              options={[
                { value: '', label: 'All Severities' },
                { value: 'Critical', label: 'Critical' },
                { value: 'High', label: 'High' },
                { value: 'Medium', label: 'Medium' },
                { value: 'Low', label: 'Low' },
              ]}
              value={severity}
              onChange={(e) => {
                setSeverity(e.target.value);
                setPage(1);
              }}
            />

            <Select
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'Open', label: 'Open' },
                { value: 'Under Review', label: 'Under Review' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Resolved', label: 'Resolved' },
                { value: 'Closed', label: 'Closed' },
              ]}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={myReportsOnly}
                  onChange={(e) => {
                    setMyReportsOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Show Only My Submissions
              </label>

              <Select
                className="py-1 text-xs"
                placeholder="All Departments"
                options={[{ value: '', label: 'All Departments' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]}
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value ? Number(e.target.value) : '');
                  setPage(1);
                }}
              />
            </div>

            <Button type="submit" size="sm" variant="secondary">
              Apply Filters
            </Button>
          </div>
        </form>
      </Card>

      {/* Main Table */}
      <Table
        columns={columns}
        data={hazards}
        keyExtractor={(h) => h.id}
        isLoading={isLoading}
        onRowClick={(h) => setDetailHazard(h)}
        pagination={{
          currentPage: page,
          totalPages,
          totalItems: total,
          pageSize: 10,
          onPageChange: setPage,
        }}
      />

      {/* Detail Drawer Modal */}
      {detailHazard && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setDetailHazard(null)} />
          <div className="fixed inset-y-0 right-0 max-w-xl w-full bg-white shadow-2xl flex flex-col z-50 animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div>
                <span className="text-2xs font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {detailHazard.hazard_code}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{detailHazard.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{detailHazard.category}</p>
              </div>
              <button
                onClick={() => setDetailHazard(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Severity</p>
                  <SeverityBadge severity={detailHazard.severity} className="mt-1" />
                </div>
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Current Status</p>
                  <StatusBadge status={detailHazard.status} className="mt-1" />
                </div>
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Location</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{detailHazard.location}</p>
                </div>
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Department</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{detailHazard.department_name || 'General'}</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Description</h4>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                  {detailHazard.description}
                </p>
              </div>

              {detailHazard.resolution_notes && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">Resolution / Mitigation</h4>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 leading-relaxed">
                    {detailHazard.resolution_notes}
                    {detailHazard.resolved_at && (
                      <p className="text-3xs text-emerald-700 mt-2">
                        Resolved on {new Date(detailHazard.resolved_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">Need Corrective Action (CAPA)?</p>
                  <p className="text-2xs text-slate-500">Assign maintenance or safety task linked to this hazard.</p>
                </div>
                {canManage && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setIsActionModalOpen(true)}
                  >
                    + Assign Action
                  </Button>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              {canManage ? (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setSelectedHazard(detailHazard);
                    setIsStatusModalOpen(true);
                  }}
                >
                  Update Hazard Status
                </Button>
              ) : (
                <div />
              )}
              <Button size="sm" variant="outline" onClick={() => setDetailHazard(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <HazardFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setSearchParams({});
        }}
        onSuccess={fetchHazards}
      />

      {/* Status Update Modal */}
      <HazardStatusModal
        hazard={selectedHazard}
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false);
          setSelectedHazard(null);
        }}
        onSuccess={() => {
          fetchHazards();
          if (detailHazard && selectedHazard && detailHazard.id === selectedHazard.id) {
            setDetailHazard(null);
          }
        }}
      />

      {/* Action Assignment Modal */}
      <ActionFormModal
        hazardId={detailHazard?.id}
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        onSuccess={() => {
          fetchHazards();
        }}
      />
    </div>
  );
};
