import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { hazardService, CreateHazardPayload } from '../../services/hazardService';
import { departmentService, userService } from '../../services/adminService';
import { Department, User } from '../../types';

interface HazardFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const HazardFormModal: React.FC<HazardFormModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Slip/Trip/Fall');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState<number | ''>('');
  const [assignedToId, setAssignedToId] = useState<number | ''>('');
  const [photoUrl, setPhotoUrl] = useState('');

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
    if (!title || !description || !location) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: CreateHazardPayload = {
        title,
        description,
        category,
        location,
        severity,
        department_id: departmentId ? Number(departmentId) : undefined,
        assigned_to_id: assignedToId ? Number(assignedToId) : undefined,
        photo_url: photoUrl || undefined,
      };

      await hazardService.createHazard(payload);
      // Reset form
      setTitle('');
      setDescription('');
      setLocation('');
      setCategory('Slip/Trip/Fall');
      setSeverity('Medium');
      setPhotoUrl('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit hazard report.');
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { value: 'Slip/Trip/Fall', label: 'Slip / Trip / Fall Hazard' },
    { value: 'Chemical', label: 'Chemical Spill / Vapor / Storage' },
    { value: 'Electrical', label: 'Electrical / Exposed High Voltage' },
    { value: 'Fire Safety', label: 'Fire Safety / Blocked Exits' },
    { value: 'Machinery', label: 'Machinery / Missing Safety Guard' },
    { value: 'Ergonomic', label: 'Ergonomic / Repetitive Strain' },
    { value: 'Biological', label: 'Biological / Biohazard' },
    { value: 'Environmental', label: 'Environmental / Lighting / Ventilation' },
    { value: 'PPE Violation', label: 'PPE Non-Compliance' },
    { value: 'Other', label: 'Other Safety Hazard' },
  ];

  const severities = [
    { value: 'Low', label: 'Low - Minor nuisance, no imminent risk' },
    { value: 'Medium', label: 'Medium - Potential injury if unaddressed' },
    { value: 'High', label: 'High - Serious risk requiring prompt intervention' },
    { value: 'Critical', label: 'Critical - Imminent severe injury / fatality danger' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Workplace Hazard"
      subtitle="Document an unsafe condition to trigger preventive investigation."
      maxWidth="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            Submit Hazard Report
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
          label="Hazard Title"
          placeholder="e.g. Hydraulic fluid leaking on assembly walkway"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Hazard Category"
            options={categories}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />

          <Select
            label="Severity Rating"
            options={severities}
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Specific Location"
            placeholder="e.g. Building A - Bay 4 Conveyor"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <Select
            label="Department"
            placeholder="Select Department"
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value ? Number(e.target.value) : '')}
          />
        </div>

        <Textarea
          label="Detailed Description & Observed Risk"
          placeholder="Describe the hazard conditions, equipment involved, and any immediate precautions taken..."
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Assign Safety Officer (Optional)"
            placeholder="Auto-assign to on-duty team"
            options={safetyOfficers.map((so) => ({ value: so.id, label: so.full_name }))}
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value ? Number(e.target.value) : '')}
          />

          <Input
            label="Photo / Attachment URL (Optional)"
            placeholder="https://..."
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};
