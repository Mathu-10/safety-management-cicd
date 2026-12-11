import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Flame,
  Plus,
  Search,
  Eye,
  FileSearch,
  MapPin,
  Calendar,
  AlertOctagon,
  CheckCircle2,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { incidentService, IncidentFilterParams } from '../../services/incidentService';
import { departmentService } from '../../services/adminService';
import { IncidentReport, Department } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge, SeverityBadge, StatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Card } from '../../components/common/Card';
import { IncidentFormModal } from '../../components/incidents/IncidentFormModal';
import { IncidentInvestigationModal } from '../../components/incidents/IncidentInvestigationModal';
import { ActionFormModal } from '../../components/actions/ActionModals';

export const IncidentsListPage: React.FC = () => {
  const { hasRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [incidentType, setIncidentType] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState(() => searchParams.get('status') || '');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [myReportsOnly, setMyReportsOnly] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(() => searchParams.get('action') === 'new');
  const [isInvestigateModalOpen, setIsInvestigateModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null);
  const [detailIncident, setDetailIncident] = useState<IncidentReport | null>(null);

  const canInvestigate = hasRole(['admin', 'safety_officer']);

  const fetchIncidents = async () => {
    setIsLoading(true);
    try {
      const params: IncidentFilterParams = {
        search: search || undefined,
        incident_type: incidentType || undefined,
        severity: severity || undefined,
        status: status || undefined,
        department_id: departmentId ? Number(departmentId) : undefined,
        my_reports_only: myReportsOnly,
        page,
        page_size: 10,
      };

      const res = await incidentService.getIncidents(params);
      setIncidents(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Error loading incidents:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(console.error);
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [page, incidentType, severity, status, departmentId, myReportsOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchIncidents();
  };

  const columns: Column<IncidentReport>[] = [
    {
      header: 'Incident Ref & Title',
      render: (inc) => (
        <div className="max-w-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-2xs font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
              {inc.incident_code}
            </span>
            <span className="text-2xs text-slate-400">
              {new Date(inc.incident_date).toLocaleDateString()}
            </span>
          </div>
          <p className="font-semibold text-slate-900 text-xs mt-1 truncate">{inc.title}</p>
          <p className="text-2xs text-slate-500 font-medium">{inc.incident_type}</p>
        </div>
      ),
    },
    {
      header: 'Location & Dept',
      render: (inc) => (
        <div>
          <p className="font-medium text-slate-800 text-xs flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-400" />
            {inc.location}
          </p>
          <p className="text-2xs text-slate-500">{inc.department_name || 'General'}</p>
        </div>
      ),
    },
    {
      header: 'Severity',
      render: (inc) => <SeverityBadge severity={inc.severity} />,
    },
    {
      header: 'Status',
      render: (inc) => <StatusBadge status={inc.status} />,
    },
    {
      header: 'Investigator',
      render: (inc) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">
            {inc.assigned_officer_name || 'Unassigned'}
          </p>
          <p className="text-2xs text-slate-500">
            Reporter: {inc.reported_by_name}
          </p>
        </div>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      render: (inc) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDetailIncident(inc)}
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </Button>

          {canInvestigate && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedIncident(inc);
                setIsInvestigateModalOpen(true);
              }}
            >
              <FileSearch className="h-3.5 w-3.5 mr-1" />
              Investigate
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
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Incident Reports & Investigation</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log injuries, near-misses, and equipment failures. Perform Root Cause Analysis (RCA).
          </p>
        </div>
        <Button
          variant="danger"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setIsFormModalOpen(true)}
        >
          Report Incident
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <Input
                placeholder="Search incidents, root cause, people involved..."
                leftIcon={<Search className="h-4 w-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              options={[
                { value: '', label: 'All Incident Types' },
                { value: 'Injury', label: 'Injury' },
                { value: 'Near Miss', label: 'Near Miss' },
                { value: 'Property Damage', label: 'Property Damage' },
                { value: 'Equipment Failure', label: 'Equipment Failure' },
                { value: 'Unsafe Behavior', label: 'Unsafe Behavior' },
              ]}
              value={incidentType}
              onChange={(e) => {
                setIncidentType(e.target.value);
                setPage(1);
              }}
            />

            <Select
              options={[
                { value: '', label: 'All Severities' },
                { value: 'Critical', label: 'Critical' },
                { value: 'Severe', label: 'Severe' },
                { value: 'Moderate', label: 'Moderate' },
                { value: 'Minor', label: 'Minor' },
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
                { value: 'Reported', label: 'Reported' },
                { value: 'Investigating', label: 'Investigating' },
                { value: 'Action Required', label: 'Action Required' },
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
        data={incidents}
        keyExtractor={(inc) => inc.id}
        isLoading={isLoading}
        onRowClick={(inc) => setDetailIncident(inc)}
        pagination={{
          currentPage: page,
          totalPages,
          totalItems: total,
          pageSize: 10,
          onPageChange: setPage,
        }}
      />

      {/* Incident Detail Drawer */}
      {detailIncident && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setDetailIncident(null)} />
          <div className="fixed inset-y-0 right-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col z-50 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div>
                <span className="text-2xs font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {detailIncident.incident_code}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{detailIncident.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {detailIncident.incident_type} • Occurred on {new Date(detailIncident.incident_date).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setDetailIncident(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Severity</p>
                  <SeverityBadge severity={detailIncident.severity} className="mt-1" />
                </div>
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Status</p>
                  <StatusBadge status={detailIncident.status} className="mt-1" />
                </div>
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Location</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{detailIncident.location}</p>
                </div>
                <div>
                  <p className="text-3xs uppercase font-bold text-slate-400">Investigator</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{detailIncident.assigned_officer_name || 'Unassigned'}</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Description</h4>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                  {detailIncident.description}
                </p>
              </div>

              {detailIncident.people_involved && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">People Involved & Witnesses</h4>
                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {detailIncident.people_involved}
                  </p>
                </div>
              )}

              {detailIncident.immediate_action && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Immediate Action Taken</h4>
                  <p className="text-xs text-slate-700 bg-amber-50/60 p-3 rounded-lg border border-amber-200/60 leading-relaxed">
                    {detailIncident.immediate_action}
                  </p>
                </div>
              )}

              {detailIncident.root_cause && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2">Root Cause Analysis (RCA)</h4>
                  <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-950 leading-relaxed">
                    {detailIncident.root_cause}
                  </div>
                </div>
              )}

              {detailIncident.investigation_notes && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Lead Safety Investigation Notes</h4>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed">
                    {detailIncident.investigation_notes}
                  </div>
                </div>
              )}

              <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">Assign Corrective & Preventive Action (CAPA)</p>
                  <p className="text-2xs text-slate-500">Formally assign tasks to eliminate recurrence.</p>
                </div>
                {canInvestigate && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setIsActionModalOpen(true)}
                  >
                    + Assign CAPA
                  </Button>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              {canInvestigate ? (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setSelectedIncident(detailIncident);
                    setIsInvestigateModalOpen(true);
                  }}
                >
                  <FileSearch className="h-4 w-4 mr-1.5" />
                  Perform RCA Investigation
                </Button>
              ) : (
                <div />
              )}
              <Button size="sm" variant="outline" onClick={() => setDetailIncident(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <IncidentFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setSearchParams({});
        }}
        onSuccess={fetchIncidents}
      />

      <IncidentInvestigationModal
        incident={selectedIncident}
        isOpen={isInvestigateModalOpen}
        onClose={() => {
          setIsInvestigateModalOpen(false);
          setSelectedIncident(null);
        }}
        onSuccess={() => {
          fetchIncidents();
          if (detailIncident && selectedIncident && detailIncident.id === selectedIncident.id) {
            setDetailIncident(null);
          }
        }}
      />

      <ActionFormModal
        incidentId={detailIncident?.id}
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        onSuccess={fetchIncidents}
      />
    </div>
  );
};
