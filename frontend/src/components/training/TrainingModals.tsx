import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { trainingService, CreateProgramPayload, AssignTrainingPayload, CompleteTrainingPayload } from '../../services/trainingService';
import { employeeService, departmentService } from '../../services/adminService';
import { TrainingProgram, TrainingRecord, Employee, Department } from '../../types';

// 1. Program Modal
export const TrainingProgramModal: React.FC<{
  program?: TrainingProgram | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ program, isOpen, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('OSHA General');
  const [durationHours, setDurationHours] = useState(1.5);
  const [validityMonths, setValidityMonths] = useState(12);
  const [isMandatory, setIsMandatory] = useState(true);
  const [targetDepartments, setTargetDepartments] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (program && isOpen) {
      setTitle(program.title);
      setDescription(program.description);
      setCategory(program.category);
      setDurationHours(program.duration_hours);
      setValidityMonths(program.validity_months);
      setIsMandatory(program.is_mandatory);
      setTargetDepartments(program.target_departments || 'All');
    } else if (isOpen) {
      setTitle('');
      setDescription('');
      setCategory('OSHA General');
      setDurationHours(1.5);
      setValidityMonths(12);
      setIsMandatory(true);
      setTargetDepartments('All');
    }
  }, [program, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      setError('Please provide title and description.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: CreateProgramPayload = {
        title,
        description,
        category,
        duration_hours: Number(durationHours),
        validity_months: Number(validityMonths),
        is_mandatory: isMandatory,
        target_departments: targetDepartments,
      };

      if (program) {
        await trainingService.updateProgram(program.id, payload);
      } else {
        await trainingService.createProgram(payload);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save training program.');
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { value: 'OSHA General', label: 'OSHA General Industry' },
    { value: 'Hazardous Materials', label: 'Hazardous Materials & Chemical Safety' },
    { value: 'Fire Safety', label: 'Fire Safety & Emergency Evacuation' },
    { value: 'Equipment Safety', label: 'Heavy Equipment & Forklift Operation' },
    { value: 'Electrical & Energy', label: 'Electrical Safety & LOTO' },
    { value: 'Ergonomics', label: 'Ergonomics & Strain Prevention' },
    { value: 'First Aid & CPR', label: 'First Aid, CPR & AED' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={program ? 'Edit Training Program' : 'Create Training Program'}
      subtitle="Define curriculum requirements, duration, and certification validity."
      maxWidth="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            {program ? 'Update Program' : 'Create Program'}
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
          label="Program Title"
          placeholder="e.g. Lockout/Tagout (LOTO) & High Voltage Procedures"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            options={categories}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />

          <Input
            label="Target Departments"
            placeholder="e.g. All, or Manufacturing, Chemical"
            value={targetDepartments}
            onChange={(e) => setTargetDepartments(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Duration (Hours)"
            type="number"
            step="0.5"
            min="0.5"
            value={durationHours}
            onChange={(e) => setDurationHours(Number(e.target.value))}
            required
          />

          <Input
            label="Validity (Months before renewal)"
            type="number"
            min="1"
            max="60"
            value={validityMonths}
            onChange={(e) => setValidityMonths(Number(e.target.value))}
            required
          />
        </div>

        <Textarea
          label="Syllabus / Learning Objectives"
          placeholder="Core modules, practical demonstrations, testing criteria..."
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="isMandatory"
            checked={isMandatory}
            onChange={(e) => setIsMandatory(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="isMandatory" className="text-xs font-semibold text-slate-800 cursor-pointer">
            Mandatory Compliance Requirement for All Applicable Staff
          </label>
        </div>
      </form>
    </Modal>
  );
};

// 2. Training Assign Modal
export const TrainingAssignModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ isOpen, onClose, onSuccess }) => {
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<number | ''>('');
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      trainingService.getPrograms().then(setPrograms).catch(console.error);
      employeeService.getEmployees().then(setEmployees).catch(console.error);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramId || selectedEmployeeIds.length === 0 || !dueDate) {
      setError('Please select a program, at least one employee, and a due date.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: AssignTrainingPayload = {
        program_id: Number(selectedProgramId),
        employee_ids: selectedEmployeeIds,
        due_date: dueDate,
      };

      await trainingService.assignTraining(payload);
      setSelectedEmployeeIds([]);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to assign training.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleEmployee = (id: number) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedEmployeeIds.length === employees.length) {
      setSelectedEmployeeIds([]);
    } else {
      setSelectedEmployeeIds(employees.map((e) => e.id));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Safety Training"
      subtitle="Enroll employees into required courses and establish completion milestones."
      maxWidth="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={selectedEmployeeIds.length === 0}
          >
            Assign to {selectedEmployeeIds.length} Employee(s)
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

        <Select
          label="Select Training Course"
          placeholder="Choose program..."
          options={programs.map((p) => ({
            value: p.id,
            label: `[${p.code}] ${p.title} (${p.duration_hours}h)`,
          }))}
          value={selectedProgramId}
          onChange={(e) => setSelectedProgramId(e.target.value ? Number(e.target.value) : '')}
          required
        />

        <Input
          label="Completion Due Date"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          required
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Target Employees ({selectedEmployeeIds.length} selected)
            </label>
            <button
              type="button"
              onClick={selectAll}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              {selectedEmployeeIds.length === employees.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 p-1">
            {employees.map((emp) => {
              const isChecked = selectedEmployeeIds.includes(emp.id);
              return (
                <div
                  key={emp.id}
                  onClick={() => toggleEmployee(emp.id)}
                  className={`flex items-center justify-between p-2.5 rounded-md hover:bg-slate-50 cursor-pointer transition-colors ${
                    isChecked ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        {emp.first_name} {emp.last_name}
                      </p>
                      <p className="text-2xs text-slate-500">
                        {emp.employee_code} • {emp.job_title} ({emp.department_name})
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
};

// 3. Training Complete Modal
export const TrainingCompleteModal: React.FC<{
  record: TrainingRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ record, isOpen, onClose, onSuccess }) => {
  const [score, setScore] = useState<number>(95);
  const [certificateUrl, setCertificateUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (record && isOpen) {
      setScore(record.score || 95);
      setCertificateUrl(record.certificate_url || `https://certs.safetrack.internal/${record.program_code}-${record.employee_code}.pdf`);
      setNotes(record.notes || '');
    }
  }, [record, isOpen]);

  if (!record) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const payload: CompleteTrainingPayload = {
        score: Number(score),
        certificate_url: certificateUrl || undefined,
        notes: notes || undefined,
      };

      await trainingService.completeTraining(record.id, payload);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to record training completion.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Training Completion"
      subtitle={`${record.program_title} - ${record.employee_name}`}
      maxWidth="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleSubmit} isLoading={isLoading}>
            Verify & Issue Certificate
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
          label="Assessment Score (%)"
          type="number"
          min="0"
          max="100"
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          required
        />

        <Input
          label="Certificate URL / Verification Reference"
          placeholder="https://..."
          value={certificateUrl}
          onChange={(e) => setCertificateUrl(e.target.value)}
        />

        <Textarea
          label="Instructor Notes & Observations"
          placeholder="Demonstrated complete proficiency in safety protocols..."
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </form>
    </Modal>
  );
};
