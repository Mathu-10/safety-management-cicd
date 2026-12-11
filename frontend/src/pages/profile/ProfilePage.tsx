import React, { useState } from 'react';
import { User as UserIcon, Lock, Mail, Building2, Briefcase, Shield, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { Card, CardHeader, CardBody, CardFooter } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setErrorMsg('Please fill in both current and new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }

    setIsUpdating(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await authService.changePassword(currentPassword, newPassword);
      setSuccessMsg('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || 'Failed to update password.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Profile & Security Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          View your corporate credentials, assigned role permissions, and update password.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Identity Card */}
        <Card className="md:col-span-1 text-center p-6 space-y-4">
          <div className="mx-auto h-20 w-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
            {user?.full_name?.charAt(0) || 'U'}
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">{user?.full_name}</h3>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col items-center gap-1.5">
            <span className="text-3xs uppercase font-bold text-slate-400">System Role</span>
            <Badge variant="primary" className="capitalize">
              {user?.role === 'safety_officer' ? 'Safety Officer' : user?.role}
            </Badge>
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 text-left space-y-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-400" />
              <span>{user?.department_name || 'General Operations'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-slate-400" />
              <span>{user?.job_title || 'Workforce Member'}</span>
            </div>
          </div>
        </Card>

        {/* Change Password Card */}
        <Card className="md:col-span-2">
          <CardHeader
            title="Update Password"
            subtitle="Ensure your account is protected with a strong passphrase."
          />
          <form onSubmit={handlePasswordChange}>
            <CardBody className="space-y-4">
              {successMsg && (
                <div className="p-3 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  {successMsg}
                </div>
              )}

              {errorMsg && (
                <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-800 rounded-lg">
                  {errorMsg}
                </div>
              )}

              <Input
                label="Current Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="h-4 w-4" />}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />

              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="h-4 w-4" />}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              <Input
                label="Confirm New Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="h-4 w-4" />}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </CardBody>

            <CardFooter>
              <span className="text-2xs text-slate-400">Must be at least 6 characters</span>
              <Button type="submit" variant="primary" isLoading={isUpdating}>
                Change Password
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};
