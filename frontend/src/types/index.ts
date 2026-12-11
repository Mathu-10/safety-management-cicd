export type UserRole = 'admin' | 'safety_officer' | 'employee';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
  employee_id?: number | null;
  department_id?: number | null;
  department_name?: string | null;
  job_title?: string | null;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string | null;
  head_name?: string | null;
  location?: string | null;
  created_at: string;
  updated_at: string;
  employee_count?: number;
  open_hazards_count?: number;
  incidents_count?: number;
  compliance_rate?: number;
}

export interface Employee {
  id: number;
  user_id?: number | null;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  job_title: string;
  department_id: number;
  hire_date?: string | null;
  status: 'Active' | 'On Leave' | 'Inactive';
  emergency_contact?: string | null;
  created_at: string;
  updated_at: string;
  department_name?: string | null;
  completed_trainings?: number;
  pending_trainings?: number;
  training_compliance_rate?: number;
}

export type HazardSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type HazardStatus = 'Open' | 'Under Review' | 'In Progress' | 'Resolved' | 'Closed';

export interface HazardReport {
  id: number;
  hazard_code: string;
  title: string;
  description: string;
  category: string;
  location: string;
  severity: HazardSeverity;
  status: HazardStatus;
  reported_by_id: number;
  assigned_to_id?: number | null;
  department_id?: number | null;
  photo_url?: string | null;
  resolution_notes?: string | null;
  resolved_at?: string | null;
  reported_at: string;
  created_at: string;
  updated_at: string;
  reported_by_name?: string;
  reported_by_email?: string;
  assigned_to_name?: string | null;
  department_name?: string | null;
  actions_count?: number;
}

export type IncidentType = 'Injury' | 'Near Miss' | 'Property Damage' | 'Equipment Failure' | 'Unsafe Behavior';
export type IncidentSeverity = 'Minor' | 'Moderate' | 'Severe' | 'Critical';
export type IncidentStatus = 'Reported' | 'Investigating' | 'Action Required' | 'Resolved' | 'Closed';

export interface IncidentReport {
  id: number;
  incident_code: string;
  title: string;
  description: string;
  incident_type: IncidentType;
  severity: IncidentSeverity;
  location: string;
  incident_date: string;
  people_involved?: string | null;
  root_cause?: string | null;
  immediate_action?: string | null;
  status: IncidentStatus;
  reported_by_id: number;
  assigned_officer_id?: number | null;
  department_id?: number | null;
  investigation_notes?: string | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
  reported_by_name?: string;
  reported_by_email?: string;
  assigned_officer_name?: string | null;
  department_name?: string | null;
  corrective_actions_count?: number;
}

export type ActionPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ActionStatus = 'Pending' | 'In Progress' | 'Completed' | 'Overdue';

export interface CorrectiveAction {
  id: number;
  action_code: string;
  title: string;
  description: string;
  hazard_id?: number | null;
  incident_id?: number | null;
  assigned_to_id?: number | null;
  assigned_by_id: number;
  priority: ActionPriority;
  status: ActionStatus;
  due_date: string;
  completed_at?: string | null;
  completion_notes?: string | null;
  created_at: string;
  updated_at: string;
  assigned_to_name?: string | null;
  assigned_to_email?: string | null;
  assigned_by_name?: string | null;
  hazard_code?: string | null;
  hazard_title?: string | null;
  incident_code?: string | null;
  incident_title?: string | null;
  is_overdue?: boolean;
}

export interface TrainingProgram {
  id: number;
  code: string;
  title: string;
  description: string;
  category: string;
  duration_hours: number;
  validity_months: number;
  is_mandatory: boolean;
  target_departments?: string | null;
  created_at: string;
  updated_at: string;
  enrolled_count?: number;
  completed_count?: number;
  compliance_rate?: number;
}

export type TrainingRecordStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Expired' | 'Overdue';

export interface TrainingRecord {
  id: number;
  program_id: number;
  employee_id: number;
  status: TrainingRecordStatus;
  completion_percentage: number;
  score?: number | null;
  assigned_date: string;
  due_date: string;
  completed_date?: string | null;
  expiry_date?: string | null;
  certificate_url?: string | null;
  notes?: string | null;
  verified_by_id?: number | null;
  created_at: string;
  updated_at: string;
  program_title?: string;
  program_category?: string;
  program_code?: string;
  duration_hours?: number;
  validity_months?: number;
  employee_name?: string;
  employee_code?: string;
  employee_email?: string;
  department_name?: string;
}

export interface ComplianceScoreSummary {
  overall_score: number;
  training_compliance_rate: number;
  hazard_resolution_rate: number;
  incident_closure_rate: number;
  action_completion_rate: number;
  open_hazards_count: number;
  critical_hazards_count: number;
  active_incidents_count: number;
  overdue_actions_count: number;
  total_employees: number;
  total_departments: number;
}

export interface DepartmentCompliance {
  id: number;
  name: string;
  code: string;
  employee_count: number;
  compliance_score: number;
  open_hazards: number;
  active_incidents: number;
  training_rate: number;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export interface TrendPoint {
  month: string;
  hazards: number;
  incidents: number;
  trainings_completed: number;
  compliance_score: number;
}

export interface RecentActivityItem {
  id: number;
  type: 'hazard' | 'incident' | 'training' | 'action';
  title: string;
  description: string;
  status: string;
  severity?: string | null;
  time_ago: string;
  created_at: string;
  user_name?: string | null;
}

export interface DashboardData {
  summary: ComplianceScoreSummary;
  department_compliance: DepartmentCompliance[];
  hazards_by_category: CategoryCount[];
  hazards_by_severity: CategoryCount[];
  hazards_by_status: CategoryCount[];
  incidents_by_type: CategoryCount[];
  training_status_breakdown: CategoryCount[];
  monthly_trend: TrendPoint[];
  recent_activity: RecentActivityItem[];
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  link?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user_id?: number | null;
  user_email?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  details?: string | null;
  ip_address?: string | null;
  created_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
