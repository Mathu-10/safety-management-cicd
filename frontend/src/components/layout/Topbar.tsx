import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Bell,
  Plus,
  AlertTriangle,
  Flame,
  LogOut,
  User,
  Shield,
  CheckCircle2,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Button } from '../common/Button';

export const Topbar: React.FC<{ onMenuClick: () => void }> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (quickRef.current && !quickRef.current.contains(event.target as Node)) {
        setIsQuickCreateOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between">
      {/* Left section: Hamburger for mobile + System Status */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            EHS Live Monitoring
          </span>
        </div>
      </div>

      {/* Right section: Quick actions, notifications, user menu */}
      <div className="flex items-center gap-3">
        {/* Quick Report Dropdown */}
        <div className="relative" ref={quickRef}>
          <Button
            size="sm"
            variant="danger"
            leftIcon={<Plus className="h-4 w-4" />}
            rightIcon={<ChevronDown className="h-3.5 w-3.5" />}
            onClick={() => setIsQuickCreateOpen(!isQuickCreateOpen)}
          >
            Emergency Report
          </Button>

          {isQuickCreateOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200/80 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
              <button
                onClick={() => {
                  setIsQuickCreateOpen(false);
                  navigate('/hazards?action=new');
                }}
                className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-amber-50/80 hover:text-amber-900 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Report Hazard</p>
                  <p className="text-3xs text-slate-500">Unsafe condition, slip, chemical</p>
                </div>
              </button>

              <button
                onClick={() => {
                  setIsQuickCreateOpen(false);
                  navigate('/incidents?action=new');
                }}
                className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-rose-50/80 hover:text-rose-900 flex items-center gap-2.5 transition-colors cursor-pointer border-t border-slate-100"
              >
                <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                  <Flame className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Report Incident</p>
                  <p className="text-3xs text-slate-500">Injury, near miss, damage</p>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-4 min-w-[1rem] px-1 bg-rose-600 text-white rounded-full text-3xs font-bold flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
                  <p className="text-2xs text-slate-500">{unreadCount} unread alerts</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No notifications right now
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markAsRead(n.id);
                        if (n.link) {
                          setIsNotifOpen(false);
                          navigate(n.link);
                        }
                      }}
                      className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 ${
                        !n.is_read ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className="mt-0.5">
                        {n.type === 'danger' && <AlertTriangle className="h-4 w-4 text-rose-600" />}
                        {n.type === 'warning' && <AlertTriangle className="h-4 w-4 text-amber-600" />}
                        {n.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        {n.type === 'info' && <Shield className="h-4 w-4 text-blue-600" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs ${!n.is_read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                          {n.title}
                        </p>
                        <p className="text-2xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.full_name}</p>
              <p className="text-3xs text-slate-400 capitalize font-medium">
                {user?.role === 'safety_officer' ? 'Safety Officer' : user?.role}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200/80 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">{user?.full_name}</p>
                <p className="text-2xs text-slate-500 truncate">{user?.email}</p>
                {user?.department_name && (
                  <span className="inline-block mt-1 text-3xs font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    {user.department_name}
                  </span>
                )}
              </div>

              <Link
                to="/profile"
                onClick={() => setIsProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <User className="h-4 w-4 text-slate-400" />
                <span>My Profile & Settings</span>
              </Link>

              <button
                onClick={handleLogout}
                className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer border-t border-slate-100"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
