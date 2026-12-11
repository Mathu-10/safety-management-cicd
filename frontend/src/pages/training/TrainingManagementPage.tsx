import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Award,
  Users,
  BookOpen,
  Calendar,
  Layers,
  FileCheck,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { trainingService, TrainingRecordFilterParams } from '../../services/trainingService';
import { departmentService } from '../../services/adminService';
import { TrainingProgram, TrainingRecord, Department } from '../../types';
import { Table, Column } from '../../components/common/Table';
import { Badge, StatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { TrainingProgramModal, TrainingAssignModal, TrainingCompleteModal } from '../../components/training/TrainingModals';

export const TrainingManagementPage: React.FC = () => {
  const { user, hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'records' | 'programs'>('records');

  // Program list
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  // Record list & pagination
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [programFilter, setProgramFilter] = useState<number | ''>('');
  const [departmentFilter, setDepartmentFilter] = useState<number | ''>('');
  const [myRecordsOnly, setMyRecordsOnly] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Modals
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<TrainingProgram | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<TrainingRecord | null>(null);

  const canManage = hasRole(['admin', 'safety_officer']);

  const loadPrograms = async () => {
    try {
      const data = await trainingService.getPrograms();
      setPrograms(data);
    } catch (err) {
      console.error('Error fetching programs:', err);
    }
  };

  const loadRecords = async () => {
    setIsLoading(true);
    try {
      const params: TrainingRecordFilterParams = {
        search: search || undefined,
        status: statusFilter || undefined,
        program_id: programFilter ? Number(programFilter) : undefined,
        department_id: departmentFilter ? Number(departmentFilter) : undefined,
        my_records_only: myRecordsOnly || (!canManage),
        page,
        page_size: 10,
      };

      const res = await trainingService.getRecords(params);
      setRecords(res.items);
      setTotalRecords(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Error fetching training records:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(console.error);
    loadPrograms();
  }, []);

  useEffect(() => {
    if (activeTab === 'records') {
      loadRecords();
    } else {
      loadPrograms();
    }
  }, [activeTab, page, statusFilter, programFilter, departmentFilter, myRecordsOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadRecords();
  };

  // Columns for Records
  const recordColumns: Column<TrainingRecord>[] = [
    {
      header: 'Employee',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 text-xs">{r.employee_name}</p>
          <p className="text-2xs text-slate-500">
            {r.employee_code} • {r.department_name || 'General'}
          </p>
        </div>
      ),
    },
    {
      header: 'Training Program',
      render: (r) => (
        <div className="max-w-xs">
          <p className="font-semibold text-slate-800 text-xs truncate">{r.program_title}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-2xs font-mono text-blue-600 bg-blue-50 px-1 py-0.2 rounded">
              {r.program_code}
            </span>
            <span className="text-3xs text-slate-400">{r.duration_hours}h duration</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Progress',
      render: (r) => (
        <div className="w-32">
          <div className="flex items-center justify-between text-2xs mb-1 font-medium">
            <span className="text-slate-700">{r.completion_percentage}%</span>
            {r.score && <span className="text-emerald-600 font-semibold">{r.score}% Score</span>}
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full ${
                r.completion_percentage === 100
                  ? 'bg-emerald-500'
                  : r.completion_percentage > 0
                  ? 'bg-blue-600'
                  : 'bg-slate-300'
              }`}
              style={{ width: `${r.completion_percentage}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      header: 'Due / Expiry Date',
      render: (r) => (
        <div className="text-xs">
          {r.status === 'Completed' ? (
            <div>
              <p className="text-emerald-700 font-medium">
                Done: {r.completed_date ? new Date(r.completed_date).toLocaleDateString() : 'N/A'}
              </p>
              <p className="text-2xs text-slate-400">
                Expires: {r.expiry_date ? new Date(r.expiry_date).toLocaleDateString() : 'Lifetime'}
              </p>
            </div>
          ) : (
            <div>
              <p className={`font-semibold ${r.status === 'Overdue' ? 'text-rose-600' : 'text-slate-700'}`}>
                Due: {new Date(r.due_date).toLocaleDateString()}
              </p>
              <p className="text-3xs text-slate-400">Assigned: {new Date(r.assigned_date).toLocaleDateString()}</p>
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Action',
      className: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5">
          {r.status !== 'Completed' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedRecord(r);
                setIsCompleteModalOpen(true);
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 mr-1" />
              Complete
            </Button>
          )}

          {r.status === 'Completed' && r.certificate_url && (
            <a
              href={r.certificate_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              <Award className="h-3.5 w-3.5" />
              Certificate
            </a>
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
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Safety Training Records & Certification</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track mandatory certifications, upcoming courses, renewals, and overdue safety training.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canManage && (
            <>
              <Button
                variant="outline"
                leftIcon={<BookOpen className="h-4 w-4" />}
                onClick={() => {
                  setSelectedProgram(null);
                  setIsProgramModalOpen(true);
                }}
              >
                + New Program
              </Button>

              <Button
                variant="primary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setIsAssignModalOpen(true)}
              >
                Assign Training
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('records')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'records'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Training Records & Assignments ({totalRecords})
        </button>

        <button
          onClick={() => setActiveTab('programs')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'programs'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Curriculum & Programs Catalog ({programs.length})
        </button>
      </div>

      {activeTab === 'records' ? (
        <>
          {/* Filter Bar */}
          <Card className="p-4">
            <form onSubmit={handleSearchSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="lg:col-span-2">
                  <Input
                    placeholder="Search by employee name, ID, or course title..."
                    leftIcon={<Search className="h-4 w-4" />}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <Select
                  options={[
                    { value: '', label: 'All Statuses' },
                    { value: 'Completed', label: 'Completed (Valid)' },
                    { value: 'In Progress', label: 'In Progress' },
                    { value: 'Not Started', label: 'Not Started' },
                    { value: 'Overdue', label: 'Overdue' },
                    { value: 'Expired', label: 'Expired Certification' },
                  ]}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                />

                <Select
                  placeholder="Filter by Course"
                  options={[{ value: '', label: 'All Courses' }, ...programs.map((p) => ({ value: p.id, label: p.title }))]}
                  value={programFilter}
                  onChange={(e) => {
                    setProgramFilter(e.target.value ? Number(e.target.value) : '');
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
                        checked={myRecordsOnly}
                        onChange={(e) => {
                          setMyRecordsOnly(e.target.checked);
                          setPage(1);
                        }}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      Show Only My Records
                    </label>
                  )}

                  <Select
                    className="py-1 text-xs"
                    placeholder="All Departments"
                    options={[{ value: '', label: 'All Departments' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]}
                    value={departmentFilter}
                    onChange={(e) => {
                      setDepartmentFilter(e.target.value ? Number(e.target.value) : '');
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

          {/* Table */}
          <Table
            columns={recordColumns}
            data={records}
            keyExtractor={(r) => r.id}
            isLoading={isLoading}
            pagination={{
              currentPage: page,
              totalPages,
              totalItems: totalRecords,
              pageSize: 10,
              onPageChange: setPage,
            }}
          />
        </>
      ) : (
        /* Programs Catalog Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((prog) => (
            <Card key={prog.id} className="flex flex-col justify-between hoverEffect">
              <CardBody className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-2xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {prog.code}
                  </span>
                  {prog.is_mandatory && (
                    <span className="text-3xs font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                      Mandatory
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{prog.title}</h3>
                  <p className="text-2xs font-semibold text-blue-600 mt-0.5">{prog.category}</p>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {prog.description}
                </p>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-2xs text-slate-500">
                  <div>
                    <span className="font-semibold text-slate-700">Duration:</span> {prog.duration_hours} Hours
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Validity:</span> {prog.validity_months} Months
                  </div>
                  <div className="col-span-2">
                    <span className="font-semibold text-slate-700">Target:</span> {prog.target_departments || 'All'}
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex items-center justify-between text-2xs mb-1">
                    <span className="font-semibold text-slate-700">Compliance Rate</span>
                    <span className="font-bold text-emerald-600">{prog.compliance_rate}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${prog.compliance_rate}%` }}
                    />
                  </div>
                </div>
              </CardBody>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-2xs text-slate-500">
                  {prog.enrolled_count} Enrolled • {prog.completed_count} Certified
                </span>
                {canManage && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedProgram(prog);
                      setIsProgramModalOpen(true);
                    }}
                  >
                    Edit Program
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      <TrainingProgramModal
        program={selectedProgram}
        isOpen={isProgramModalOpen}
        onClose={() => {
          setIsProgramModalOpen(false);
          setSelectedProgram(null);
        }}
        onSuccess={loadPrograms}
      />

      <TrainingAssignModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onSuccess={() => {
          loadRecords();
          loadPrograms();
        }}
      />

      <TrainingCompleteModal
        record={selectedRecord}
        isOpen={isCompleteModalOpen}
        onClose={() => {
          setIsCompleteModalOpen(false);
          setSelectedRecord(null);
        }}
        onSuccess={loadRecords}
      />
    </div>
  );
};
