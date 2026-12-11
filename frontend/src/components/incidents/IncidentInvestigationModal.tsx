import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { Textarea } from '../common/Input';
import { Button } from '../common/Button';
import { incidentService, InvestigatePayload } from '../../services/incidentService';
import { userService } from '../../services/adminService';
import { IncidentReport, User } from '../../types';

interface IncidentInvestigationModalProps {
  incident: IncidentReport | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const IncidentInvestigationModal: React.FC<IncidentInvestigationModalProps> = ({
  incident,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [rootCause, setRootCause] = useState('');
  const [immediateAction, setImmediateAction] = useState('');
  const [investigationNotes, setInvestigationNotes] = useState('');
  const [status, setStatus] = useState('Investigating');
  const [assignedOfficerId, setAssignedOfficerId] = useState<number | ''>('');
  const [safetyOfficers, setSafetyOfficers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (incident && isOpen) {
      setRootCause(incident.root_cause || '');
      setImmediateAction(incident.immediate_action || '');
      setInvestigationNotes(incident.investigation_notes || '');
      setStatus(incident.status);
      setAssignedOfficerId(incident.assigned_officer_id || '');
      userService.getUsers({ role: 'safety_officer' }).then(setSafetyOfficers).catch(console.error);
    }
  }, [incident, isOpen]);

  if (!incident) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rootCause) {
      setError('Root Cause Analysis is required to submit investigation.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: InvestigatePayload = {
        root_cause: rootCause,
        immediate_action: immediateAction || undefined,
        investigation_notes: investigationNotes || undefined,
        status,
        assigned_officer_id: assignedOfficerId ? Number(assignedOfficerId) : undefined,
      };

      await incidentService.investigateIncident(incident.id, payload);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update investigation.');
    } finally {
      setIsLoading(false);
    }
  };

  const statuses = [
    { value: 'Reported', label: 'Reported - Pending safety officer assignment' },
    { value: 'Investigating', label: 'Investigating - Active Root Cause Analysis (RCA)' },
    { value: 'Action Required', label: 'Action Required - Corrective actions pending' },
    { value: 'Resolved', label: 'Resolved - Actions executed & verified' },
    { value: 'Closed', label: 'Closed - Formally signed off' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Investigate Incident: ${incident.incident_code}`}
      subtitle={`${incident.incident_type} - ${incident.title}`}
      maxWidth="2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            Save Investigation Findings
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Investigation Status"
            options={statuses}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            required
          />

          <Select
            label="Lead Safety Investigator"
            placeholder="Select Officer"
            options={safetyOfficers.map((so) => ({ value: so.id, label: so.full_name }))}
            value={assignedOfficerId}
            onChange={(e) => setAssignedOfficerId(e.target.value ? Number(e.target.value) : '')}
          />
        </div>

        <Textarea
          label="Root Cause Analysis (5-Whys / Fishbone Analysis)"
          placeholder="Document the underlying systemic, mechanical, behavioral, or environmental causes..."
          rows={3}
          value={rootCause}
          onChange={(e) => setRootCause(e.target.value)}
          required
        />

        <Textarea
          label="Immediate Actions Taken & Work-Stop Details"
          placeholder="Containment measures, equipment tagging, first-aid administered..."
          rows={2}
          value={immediateAction}
          onChange={(e) => setImmediateAction(e.target.value)}
        />

        <Textarea
          label="EHS Investigation Notes & Witness Statements"
          placeholder="Interview notes, photo references, environmental readings, training audit results..."
          rows={3}
          value={investigationNotes}
          onChange={(e) => setInvestigationNotes(e.target.value)}
        />
      </form>
    </Modal>
  );
};
