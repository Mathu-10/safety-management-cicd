import React, { useState, useEffect } from 'react';
import { Building2, Plus, Users, AlertTriangle, ShieldCheck, MapPin, Edit, Trash2 } from 'lucide-react';
import { departmentService } from '../../services/adminService';
import { Department } from '../../types';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { DepartmentModal } from '../../components/admin/AdminModals';

export const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const data = await departmentService.getDepartments();
      setDepartments(data);
    } catch (err) {
      console.error('Error loading departments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentService.deleteDepartment(id);
        fetchDepartments();
      } catch (err: any) {
        alert(err.response?.data?.detail || 'Failed to delete department.');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <LoadingSpinner label="Loading departments..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Departments & Facilities</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure organizational divisions, facility boundaries, and leadership heads.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setSelectedDept(null);
            setIsModalOpen(true);
          }}
        >
          Add Department
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => (
          <Card key={dept.id} className="flex flex-col justify-between hoverEffect">
            <CardBody className="space-y-3">
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {dept.code}
                </span>
                <Badge variant={dept.compliance_rate && dept.compliance_rate >= 80 ? 'success' : 'warning'}>
                  {dept.compliance_rate}% Safety Index
                </Badge>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">{dept.name}</h3>
                {dept.location && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {dept.location}
                  </p>
                )}
              </div>

              {dept.head_name && (
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Lead Head:</span> {dept.head_name}
                </p>
              )}

              {dept.description && (
                <p className="text-xs text-slate-500 line-clamp-2">{dept.description}</p>
              )}

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-2xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-blue-500" />
                  <span>{dept.employee_count} Employees</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  <span>{dept.open_hazards_count} Open Hazards</span>
                </div>
              </div>
            </CardBody>

            <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSelectedDept(dept);
                  setIsModalOpen(true);
                }}
              >
                <Edit className="h-3.5 w-3.5 mr-1" />
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                onClick={() => handleDelete(dept.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <DepartmentModal
        department={selectedDept}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDept(null);
        }}
        onSuccess={fetchDepartments}
      />
    </div>
  );
};
