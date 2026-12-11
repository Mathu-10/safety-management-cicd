import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { actionService, CreateActionPayload } from '../../services/actionService';
import { userService } from '../../services/adminService';
import { CorrectiveAction, User } from '../../types';

export const ActionFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  hazardId?: number;
  incidentId?: number;
}> = ({ isOpen, onClose, onSuccess, hazardId, incidentId }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [assignedToId, setAssignedToId] = useState<number | ''>('');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      userService.getUsers().then(setUsers).catch(console.error);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !dueDate) {
      setError('Please provide action title, description, and due date.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: CreateActionPayload = {
        title,
        description,
        priority,
        due_date: dueDate,
        hazard_id: hazardId,
        incident_id: incidentId,
        assigned_to_id: assignedToId ? Number(assignedToId) : undefined,
      };

      await actionService.createAction(payload);
      setTitle('');
      setDescription('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create corrective action.');
    } finally {
      setIsLoading(false);
    }
  };

  const priorities = [
    { value: 'Low', label: 'Low - Routine preventative action' },
    { value: 'Medium', label: 'Medium - Standard remediation' },
    { value: 'High', label: 'High - Urgent safety measure' },
    { value: 'Critical', label: 'Critical - Immediate hazard isolation' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Corrective Action (CAPA)"
      subtitle="Assign corrective or preventive measures to mitigate identified risks."
      maxWidth="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            Assign Action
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
          label="Action Title"
          placeholder="e.g. Install reinforced interlock guard on Press Unit 2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Priority Level"
            options={priorities}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            required
          />

          <Input
            label="Target Completion Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        <Select
          label="Assignee Responsible"
          placeholder="Select responsible employee/officer..."
          options={users.map((u) => ({ value: u.id, label: `${u.full_name} (${u.role})` }))}
          value={assignedToId}
          onChange={(e) => setAssignedToId(e.target.value ? Number(e.target.value) : '')}
        />

        <Textarea
          label="Detailed Action Requirements"
          placeholder="Specify exact engineering controls, parts to replace, or procedural SOP updates..."
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </form>
    </Modal>
  );
};

export const ActionStatusModal: React.FC<{
  action: CorrectiveAction | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ action, isOpen, onClose, onSuccess }) => {
  const [status, setStatus] = useState<string>('In Progress');
  const [completionNotes, setCompletionNotes] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (action && isOpen) {
      setStatus(action.status === 'Overdue' ? 'In Progress' : action.status);
      setCompletionNotes(action.completion_notes || '');
    }
  }, [action, isOpen]);

  if (!action) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await actionService.updateStatus(action.id, status, completionNotes || undefined);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update action status.');
    } finally {
      setIsLoading(false);
    }
  };

  const statuses = [
    { value: 'Pending', label: 'Pending - Scheduled for execution' },
    { value: 'In Progress', label: 'In Progress - Work underway' },
    { value: 'Completed', label: 'Completed - Actions fully implemented' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Action: ${action.action_code}`}
      subtitle={action.title}
      maxWidth="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isLoading}>
            Save Status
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
          label="Progress Status"
          options={statuses}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          required
        />

        <Textarea
          label="Completion Notes / Evidence"
          placeholder="Details of the fix, test results, maintenance ticket reference..."
          rows={3}
          value={completionNotes}
          onChange={(e) => setCompletionNotes(e.target.value)}
        />
      </form>
    </Modal>
  );
};
