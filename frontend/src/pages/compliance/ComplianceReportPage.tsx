import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  Download,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Building2,
  FileText,
  BarChart3,
  TrendingUp,
  Percent
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { DashboardData } from '../../types';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const ComplianceReportPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [auditSummary, setAuditSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.getComplianceReport(),
      dashboardService.getComplianceAuditSummary(),
    ])
      .then(([reportData, summaryData]) => {
        setData(reportData);
        setAuditSummary(summaryData);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading || !data) {
    return (
      <div className="py-20 flex justify-center items-center">
        <LoadingSpinner label="Compiling regulatory compliance audit report..." size="lg" />
      </div>
    );
  }

  const { summary } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              EHS Compliance & Governance Audit
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Audit-Ready
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time compliance rating calculated across OSHA 1910, ISO 45001, and organizational EHS KPIs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint} leftIcon={<Printer className="h-4 w-4" />}>
            Print Audit Report
          </Button>
        </div>
      </div>

      {/* Hero Score Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-700">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-2xs uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30">
            Enterprise Index
          </span>
          <h3 className="text-3xl font-extrabold text-white mt-1">Composite Safety Compliance Score</h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Calculated from valid training completions (35%), hazard mitigations (25%), incident closure speed (25%), and CAPA execution (15%), penalized for critical risks.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center p-6 bg-slate-800/80 rounded-2xl border border-slate-700/80 shrink-0 w-44 text-center">
          <span className="text-4xl sm:text-5xl font-black text-emerald-400 tracking-tight">
            {summary.overall_score}%
          </span>
          <span className="text-2xs text-slate-400 uppercase font-semibold mt-1">Status: Fully Compliant</span>
        </div>
      </div>

      {/* Pillar Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-blue-600">
          <p className="text-xs font-bold text-slate-500 uppercase">Training Mandates (35% wt)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{summary.training_compliance_rate}%</p>
          <p className="text-2xs text-slate-500 mt-1">Workforce certified against active OSHA standards</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-amber-500">
          <p className="text-xs font-bold text-slate-500 uppercase">Hazard Mitigation (25% wt)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{summary.hazard_resolution_rate}%</p>
          <p className="text-2xs text-slate-500 mt-1">{summary.open_hazards_count} open hazard tickets remaining</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-emerald-500">
          <p className="text-xs font-bold text-slate-500 uppercase">Incident Resolution (25% wt)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{summary.incident_closure_rate}%</p>
          <p className="text-2xs text-slate-500 mt-1">{summary.active_incidents_count} active RCA investigations</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-indigo-500">
          <p className="text-xs font-bold text-slate-500 uppercase">Action Execution (15% wt)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{summary.action_completion_rate}%</p>
          <p className="text-2xs text-slate-500 mt-1">{summary.overdue_actions_count} overdue CAPA tasks</p>
        </Card>
      </div>

      {/* Regulatory Standards Evaluation */}
      <Card>
        <CardHeader
          title="Regulatory Framework Compliance Assessment"
          subtitle="Third-party alignment against OSHA, ISO, and NFPA safety standards"
        />
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {auditSummary?.standards?.map((std: any, idx: number) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900">{std.standard}</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xs text-slate-500">Audit Score:</span>
                  <span className="text-xs font-bold text-blue-600">{std.score}%</span>
                </div>
              </div>
              <Badge variant={std.status === 'Compliant' ? 'success' : 'warning'}>
                {std.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Department Breakdown Ranking */}
      <Card>
        <CardHeader
          title="Department Safety Score Rankings"
          subtitle="Comprehensive evaluation by functional division"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Rank & Department</th>
                <th className="py-3.5 px-3">Active Workforce</th>
                <th className="py-3.5 px-3">Open Hazards</th>
                <th className="py-3.5 px-3">Active Incidents</th>
                <th className="py-3.5 px-3">Training %</th>
                <th className="py-3.5 px-4">Compliance Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.department_compliance
                .sort((a, b) => b.compliance_score - a.compliance_score)
                .map((dept, index) => (
                  <tr key={dept.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <span className="h-6 w-6 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                          #{index + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{dept.name}</p>
                          <p className="text-3xs text-slate-400">{dept.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-700">{dept.employee_count}</td>
                    <td className="py-3.5 px-3">
                      {dept.open_hazards > 0 ? (
                        <span className="font-semibold text-rose-600">{dept.open_hazards}</span>
                      ) : (
                        <span className="text-emerald-600 font-medium">0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-700">{dept.active_incidents}</td>
                    <td className="py-3.5 px-3 font-medium text-slate-700">{dept.training_rate}%</td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          dept.compliance_score >= 80
                            ? 'success'
                            : dept.compliance_score >= 60
                            ? 'warning'
                            : 'danger'
                        }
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
    </div>
  );
};
