import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  Flame,
  GraduationCap,
  CheckSquare,
  ShieldCheck,
  Users,
  Building2,
  UserCheck,
  History,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

export const Sidebar: React.FC<{ isOpen: boolean; onClose?: () => void }> = ({ isOpen, onClose }) => {
  const { user, hasRole } = useAuth();

  const navigation: { group: string; items: NavItem[] }[] = [
    {
      group: 'Core Operations',
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Hazard Reporting', href: '/hazards', icon: AlertTriangle },
        { name: 'Incident Records', href: '/incidents', icon: Flame },
        { name: 'Training Hub', href: '/trainings', icon: GraduationCap },
        { name: 'Corrective Actions', href: '/actions', icon: CheckSquare },
      ],
    },
    {
      group: 'Governance & Analytics',
      items: [
        {
          name: 'Compliance Audits',
          href: '/compliance',
          icon: ShieldCheck,
          roles: ['admin', 'safety_officer'],
        },
      ],
    },
    {
      group: 'Administration',
      items: [
        {
          name: 'Employees',
          href: '/employees',
          icon: Users,
          roles: ['admin', 'safety_officer'],
        },
        {
          name: 'Departments',
          href: '/departments',
          icon: Building2,
          roles: ['admin'],
        },
        {
          name: 'User Accounts',
          href: '/users',
          icon: UserCheck,
          roles: ['admin'],
        },
        {
          name: 'Audit Trail',
          href: '/audit-logs',
          icon: History,
          roles: ['admin', 'safety_officer'],
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out border-r border-slate-800 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800/80 bg-slate-950/40">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              SafeTrack <span className="text-2xs font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">EHS</span>
            </h1>
            <p className="text-2xs text-slate-400 font-medium">Enterprise Safety System</p>
          </div>
        </div>

        {/* User Role Card */}
        <div className="px-4 py-3 border-b border-slate-800/60 bg-slate-950/20">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/50 border border-slate-800">
            <div className="h-8 w-8 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold text-xs">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user?.full_name}</p>
              <p className="text-2xs text-blue-400 capitalize font-medium">
                {user?.role === 'safety_officer' ? 'Safety Officer' : user?.role}
              </p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navigation.map((group, gIdx) => {
            const filteredItems = group.items.filter(
              (item) => !item.roles || hasRole(item.roles)
            );
            if (filteredItems.length === 0) return null;

            return (
              <div key={gIdx} className="space-y-1">
                <p className="px-3 text-2xs font-semibold uppercase tracking-wider text-slate-500">
                  {group.group}
                </p>
                {filteredItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm font-semibold'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                              }`}
                            />
                            <span>{item.name}</span>
                          </div>
                          {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-80" />}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-center">
          <p className="text-2xs text-slate-400 font-medium">SafeTrack v1.0.0 Enterprise</p>
          <p className="text-3xs text-slate-400 mt-0.5">OSHA & ISO 45001 Compliant</p>
        </div>
      </aside>
    </>
  );
};
