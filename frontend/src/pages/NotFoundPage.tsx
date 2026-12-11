import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 text-center">
      <div className="h-16 w-16 rounded-3xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center mb-4">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">404</h1>
      <h2 className="text-lg font-bold text-slate-800 mt-1">Page Not Found</h2>
      <p className="text-xs text-slate-500 max-w-sm mt-2">
        The safety management page or resource you requested does not exist or has been relocated.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Go Back
        </Button>
        <Link to="/dashboard">
          <Button variant="primary" size="sm" leftIcon={<Home className="h-4 w-4" />}>
            Safety Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
