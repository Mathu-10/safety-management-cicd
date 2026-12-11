import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { Textarea } from '../common/Input';
import { Button } from '../common/Button';
import { hazardService } from '../../services/hazardService';
import { userService } from '../../services/adminService';
import { HazardReport, User } from '../../types';

interface HazardStatusModalProps {
  hazard: HazardReport | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const HazardStatusModal: React.FC<HazardStatusModalProps> = ({
  hazard,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [status, setStatus] = useState<string>('In Progress');
  const [resolutionNotes, setResolutionNotes] = useState<string>('');
  const [assignedToId, setAssignedToId] = useState<number | ''>('');
  const [safetyOfficers, setSafetyOfficers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hazard && isOpen) {
      setStatus(hazard.status);
      setResolutionNotes(hazard.resolution_notes || '');
      setAssignedToId(hazard.assigned_to_id || '');
      userService.getUsers({ role: 'safety_officer' }).then(setSafetyOfficers).catch(console.error);
    }
  }, [hazard, isOpen]);

  if (!hazard) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await hazardService.updateStatus(
        hazard.id,
        status,
        resolutionNotes || undefined,
        assignedToId ? Number(assignedToId) : undefined
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update hazard status.');
    } finally {
      setIsLoading(false);
    }
  };

  const statuses = [
    { value: 'Open', label: 'Open - Awaiting Review' },
    { value: 'Under Review', label: 'Under Review - Safety assessment in progress' },
    { value: 'In Progress', label: 'In Progress - Corrective measures active' },
    { value: 'Resolved', label: 'Resolved - Hazard eliminated / mitigated' },
    { value: 'Closed', label: 'Closed - Verified & archived' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Status: ${hazard.hazard_code}`}
      subtitle={hazard.title}
      maxWidth="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            Update Status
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
          label="Hazard Status"
          options={statuses}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          required
        />

        <Select
          label="Assign Safety Officer"
          placeholder="Unassigned"
          options={safetyOfficers.map((so) => ({ value: so.id, label: so.full_name }))}
          value={assignedToId}
          onChange={(e) => setAssignedToId(e.target.value ? Number(e.target.value) : '')}
        />

        <Textarea
          label="Resolution / Mitigation Notes"
          placeholder="Document actions taken to eliminate the hazard, barrier installation, repairs completed, etc..."
          rows={4}
          value={resolutionNotes}
          onChange={(e) => setResolutionNotes(e.target.value)}
        />
      </form>
    </Modal>
  );
};
