import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, Lock, Mail, ArrowRight, ShieldCheck, Shield, UserCheck, HardHat, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('safety@safetrack.com');
  const [password, setPassword] = useState('Password123!');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSelect = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-900">
      {/* Left side: Enterprise Hero Branding */}
      <div className="lg:w-7/12 relative flex flex-col justify-between p-8 sm:p-12 lg:p-16 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                SafeTrack <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">EHS 2.0</span>
              </h1>
              <p className="text-xs text-slate-400">Employee Safety Management System</p>
            </div>
          </div>

          <div className="mt-16 lg:mt-24 max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShieldCheck className="h-4 w-4" />
              OSHA 1910 & ISO 45001 Compliance Platform
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Proactive Safety & Incident Mitigation For Every Worker.
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              SafeTrack delivers end-to-end hazard reporting, root-cause incident investigations, automated training record certification, and live compliance scoring across all departments.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800/80">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span className="text-xs font-medium text-slate-300">Live Hazard Resolution Flow</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span className="text-xs font-medium text-slate-300">Training Expiry Safeguards</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span className="text-xs font-medium text-slate-300">Dynamic Compliance Scoring</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span className="text-xs font-medium text-slate-300">Enterprise RBAC & Audit Trails</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-12 pt-6 border-t border-slate-800/60 text-slate-500 text-xs flex items-center justify-between">
          <p>© 2026 SafeTrack Inc. All rights reserved.</p>
          <p>Enterprise Edition</p>
        </div>
      </div>

      {/* Right side: Login Card & Role Switcher */}
      <div className="lg:w-5/12 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Sign In to SafeTrack</h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter your corporate credentials to access the safety workspace.
            </p>
          </div>

          {/* Quick Demo Credentials Switcher */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-500">
                1-Click Demo Profiles
              </span>
              <span className="text-3xs text-slate-400 font-medium">Password: Password123!</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSelect('admin@safetrack.com')}
                className={`p-2 rounded-lg text-left transition-all border cursor-pointer ${
                  email === 'admin@safetrack.com'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <UserCheck className="h-3.5 w-3.5 text-blue-600" />
                  <span className="text-2xs font-bold">Admin</span>
                </div>
                <p className="text-3xs text-slate-500 truncate">Sarah Connor</p>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSelect('safety@safetrack.com')}
                className={`p-2 rounded-lg text-left transition-all border cursor-pointer ${
                  email === 'safety@safetrack.com'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Shield className="h-3.5 w-3.5 text-amber-600" />
                  <span className="text-2xs font-bold">Safety Officer</span>
                </div>
                <p className="text-3xs text-slate-500 truncate">Marcus Vance</p>
              </button>

              <button
                type="button"
                onClick={() => handleDemoSelect('employee@safetrack.com')}
                className={`p-2 rounded-lg text-left transition-all border cursor-pointer ${
                  email === 'employee@safetrack.com'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <HardHat className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-2xs font-bold">Employee</span>
                </div>
                <p className="text-3xs text-slate-500 truncate">David Miller</p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-lg animate-in fade-in duration-150">
                {error}
              </div>
            )}

            <Input
              label="Corporate Email"
              type="email"
              placeholder="name@safetrack.com"
              leftIcon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full py-2.5"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Sign In
            </Button>
          </form>

          <div className="pt-2 text-center">
            <p className="text-xs text-slate-500">
              Need a staff account?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700">
                Register employee account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
