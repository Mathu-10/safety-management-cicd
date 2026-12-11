import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  Flame,
  GraduationCap,
  CheckSquare,
  Building2,
  TrendingUp,
  AlertOctagon,
  ArrowUpRight,
  Plus,
  RefreshCw,
  Clock,
  ExternalLink
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboardService';
import { DashboardData } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { Badge, SeverityBadge, StatusBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { HazardFormModal } from '../../components/hazards/HazardFormModal';
import { IncidentFormModal } from '../../components/incidents/IncidentFormModal';

const SEVERITY_COLORS: Record<string, string> = {
  Critical: '#ef4444',
  High: '#f97316',
  Medium: '#3b82f6',
  Low: '#10b981',
};

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isHazardModalOpen, setIsHazardModalOpen] = useState(false);
  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);

  const fetchDashboard = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const res = await dashboardService.getDashboardStats();
      setData(res);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch dashboard metrics.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (isLoading || !data) {
    return (
      <div className="py-20 flex justify-center items-center">
        <LoadingSpinner label="Compiling live EHS safety metrics..." size="lg" />
      </div>
    );
  }

  const { summary } = data;

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Safety Control Center
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
              Live Audited
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Welcome back, <span className="font-semibold text-slate-800">{user?.full_name}</span>. Here is your enterprise safety posture.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDashboard(false)}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsHazardModalOpen(true)}
            leftIcon={<AlertTriangle className="h-3.5 w-3.5 text-amber-600" />}
          >
            Report Hazard
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setIsIncidentModalOpen(true)}
            leftIcon={<Flame className="h-3.5 w-3.5" />}
          >
            Report Incident
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {/* Main KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Compliance Score */}
        <StatCard
          title="Overall Compliance Score"
          value={`${summary.overall_score}%`}
          subtitle="Target: >85% compliant"
          variant={summary.overall_score >= 80 ? 'emerald' : summary.overall_score >= 60 ? 'amber' : 'rose'}
          icon={<ShieldCheck className="h-6 w-6" />}
          trend={{
            value: '+2.4%',
            direction: 'up',
            label: 'vs last month',
          }}
          onClick={() => navigate('/compliance')}
        />

        {/* Training Compliance */}
        <StatCard
          title="Training Compliance"
          value={`${summary.training_compliance_rate}%`}
          subtitle="Valid certifications active"
          variant="blue"
          icon={<GraduationCap className="h-6 w-6" />}
          onClick={() => navigate('/trainings')}
        />

        {/* Hazard Resolution Rate */}
        <StatCard
          title="Hazard Resolution Rate"
          value={`${summary.hazard_resolution_rate}%`}
          subtitle={`${summary.open_hazards_count} open (${summary.critical_hazards_count} critical)`}
          variant={summary.critical_hazards_count > 0 ? 'rose' : 'amber'}
          icon={<AlertTriangle className="h-6 w-6" />}
          onClick={() => navigate('/hazards')}
        />

        {/* Incident Closure Rate */}
        <StatCard
          title="Incident Closure Rate"
          value={`${summary.incident_closure_rate}%`}
          subtitle={`${summary.active_incidents_count} active investigations`}
          variant={summary.active_incidents_count > 0 ? 'amber' : 'emerald'}
          icon={<Flame className="h-6 w-6" />}
          onClick={() => navigate('/incidents')}
        />
      </div>

      {/* Second Row: Critical Attention Alert Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => navigate('/hazards?severity=Critical')}
          className="bg-white p-4 rounded-xl border border-rose-200 shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 group-hover:scale-105 transition-transform">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Critical Open Hazards</p>
              <p className="text-xl font-bold text-slate-900">{summary.critical_hazards_count}</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-rose-600 transition-colors" />
        </div>

        <div
          onClick={() => navigate('/incidents?status=Investigating')}
          className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 group-hover:scale-105 transition-transform">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Active Investigations</p>
              <p className="text-xl font-bold text-slate-900">{summary.active_incidents_count}</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
        </div>

        <div
          onClick={() => navigate('/actions?status=Overdue')}
          className="bg-white p-4 rounded-xl border border-rose-200 shadow-xs flex items-center justify-between hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 group-hover:scale-105 transition-transform">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Overdue Corrective Actions</p>
              <p className="text-xl font-bold text-slate-900">{summary.overdue_actions_count}</p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-rose-600 transition-colors" />
        </div>
      </div>

      {/* Third Row: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Trend Chart */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="EHS Compliance & Activity Trend"
            subtitle="Monthly trajectory of safety mitigation and certifications"
          />
          <CardBody className="pt-2">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthly_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="complianceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    dataKey="compliance_score"
                    name="Compliance Score (%)"
                    stroke="#2563eb"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#complianceGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="hazards"
                    name="Hazards Logged"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                  <Area
                    type="monotone"
                    dataKey="incidents"
                    name="Incidents"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        {/* Hazards by Category Pie Chart */}
        <Card>
          <CardHeader
            title="Hazards by Category"
            subtitle="Risk category distribution"
          />
          <CardBody className="pt-0">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.hazards_by_category}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {data.hazards_by_category.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Fourth Row: Department-wise Compliance Table & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Compliance Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Department Compliance Standings"
            subtitle="Real-time department safety performance and active issues"
            action={
              <Button size="sm" variant="ghost" onClick={() => navigate('/compliance')}>
                Full Audit Report <ExternalLink className="h-3.5 w-3.5 ml-1" />
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-3">Active Staff</th>
                  <th className="py-3 px-3">Open Hazards</th>
                  <th className="py-3 px-3">Training %</th>
                  <th className="py-3 px-4">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.department_compliance.map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{dept.name}</p>
                      <p className="text-3xs text-slate-500">{dept.code}</p>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700">{dept.employee_count}</td>
                    <td className="py-3 px-3">
                      {dept.open_hazards > 0 ? (
                        <span className="font-semibold text-rose-600">{dept.open_hazards}</span>
                      ) : (
                        <span className="text-emerald-600 font-medium">0</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full"
                            style={{ width: `${dept.training_rate}%` }}
                          />
                        </div>
                        <span className="font-medium text-slate-700">{dept.training_rate}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={dept.compliance_score >= 80 ? 'success' : dept.compliance_score >= 60 ? 'warning' : 'danger'}
                      >
                        {dept.compliance_score}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Activity Feed */}
        <Card>
          <CardHeader
            title="Recent Safety Activity"
            subtitle="Latest reports and logs"
          />
          <CardBody className="p-0">
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {data.recent_activity.map((act, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    if (act.type === 'hazard') navigate('/hazards');
                    if (act.type === 'incident') navigate('/incidents');
                  }}
                  className="p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3"
                >
                  <div className="mt-1">
                    {act.type === 'hazard' && <AlertTriangle className="h-4 w-4 text-amber-500" />}
                    {act.type === 'incident' && <Flame className="h-4 w-4 text-rose-500" />}
                    {act.type === 'training' && <GraduationCap className="h-4 w-4 text-blue-500" />}
                    {act.type === 'action' && <CheckSquare className="h-4 w-4 text-emerald-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{act.title}</p>
                      {act.severity && <SeverityBadge severity={act.severity} />}
                    </div>
                    <p className="text-2xs text-slate-500 mt-0.5 line-clamp-2">{act.description}</p>
                    <p className="text-3xs text-slate-400 mt-1">Reported by: {act.user_name}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Form Modals */}
      <HazardFormModal
        isOpen={isHazardModalOpen}
        onClose={() => setIsHazardModalOpen(false)}
        onSuccess={() => fetchDashboard(false)}
      />

      <IncidentFormModal
        isOpen={isIncidentModalOpen}
        onClose={() => setIsIncidentModalOpen(false)}
        onSuccess={() => fetchDashboard(false)}
      />
    </div>
  );
};
