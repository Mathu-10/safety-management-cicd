import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { incidentService, CreateIncidentPayload } from '../../services/incidentService';
import { departmentService, userService } from '../../services/adminService';
import { Department, User } from '../../types';

interface IncidentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const IncidentFormModal: React.FC<IncidentFormModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [incidentType, setIncidentType] = useState('Near Miss');
  const [severity, setSeverity] = useState('Moderate');
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 16));
  const [peopleInvolved, setPeopleInvolved] = useState('');
  const [description, setDescription] = useState('');
  const [immediateAction, setImmediateAction] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [assignedOfficerId, setAssignedOfficerId] = useState<number | ''>('');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [safetyOfficers, setSafetyOfficers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      departmentService.getDepartments().then(setDepartments).catch(console.error);
      userService.getUsers({ role: 'safety_officer' }).then(setSafetyOfficers).catch(console.error);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location || !incidentDate) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: CreateIncidentPayload = {
        title,
        description,
        incident_type: incidentType,
        severity,
        location,
        incident_date: new Date(incidentDate).toISOString(),
        people_involved: peopleInvolved || undefined,
        immediate_action: immediateAction || undefined,
        root_cause: rootCause || undefined,
        department_id: departmentId ? Number(departmentId) : undefined,
        assigned_officer_id: assignedOfficerId ? Number(assignedOfficerId) : undefined,
      };

      await incidentService.createIncident(payload);
      // Reset
      setTitle('');
      setDescription('');
      setLocation('');
      setPeopleInvolved('');
      setImmediateAction('');
      setRootCause('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit incident report.');
    } finally {
      setIsLoading(false);
    }
  };

  const incidentTypes = [
    { value: 'Injury', label: 'Injury - First Aid / Recordable Medical' },
    { value: 'Near Miss', label: 'Near Miss - Close Call with no injury' },
    { value: 'Property Damage', label: 'Property Damage - Facility / Structural' },
    { value: 'Equipment Failure', label: 'Equipment Failure - Machine Breakdown' },
    { value: 'Unsafe Behavior', label: 'Unsafe Behavior - Protocol Violation' },
  ];

  const severities = [
    { value: 'Minor', label: 'Minor - First aid or minor cleanup' },
    { value: 'Moderate', label: 'Moderate - Medical treatment / lost work time' },
    { value: 'Severe', label: 'Severe - Hospitalization / extensive damage' },
    { value: 'Critical', label: 'Critical - Life threatening / major disaster' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Safety Incident"
      subtitle="Log workplace injury, near miss, or property damage for investigation."
      maxWidth="2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleSubmit} isLoading={isLoading}>
            Submit Incident Report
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
          label="Incident Title"
          placeholder="e.g. Forklift near-miss at Distribution Aisle 4 intersection"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Incident Type"
            options={incidentTypes}
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            required
          />

          <Select
            label="Incident Severity"
            options={severities}
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Date & Time of Incident"
            type="datetime-local"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            required
          />

          <Input
            label="Location"
            placeholder="e.g. Warehouse Hub C - Bay 6"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Department Involved"
            placeholder="Select Department"
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value ? Number(e.target.value) : '')}
          />

          <Input
            label="People Involved / Witnesses"
            placeholder="e.g. John Doe (Driver), Jane Smith (Witness)"
            value={peopleInvolved}
            onChange={(e) => setPeopleInvolved(e.target.value)}
          />
        </div>

        <Textarea
          label="Incident Description"
          placeholder="Detailed sequence of events, sequence leading up to the incident..."
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label="Immediate Action Taken"
            placeholder="First aid given, power shut off, work stopped..."
            rows={2}
            value={immediateAction}
            onChange={(e) => setImmediateAction(e.target.value)}
          />

          <Textarea
            label="Initial Root Cause Thoughts (Optional)"
            placeholder="Inadequate lighting, lack of guardrails, worn brakes..."
            rows={2}
            value={rootCause}
            onChange={(e) => setRootCause(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};
