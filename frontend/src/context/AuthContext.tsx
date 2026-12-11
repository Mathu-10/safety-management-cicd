import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authService, LoginPayload, RegisterPayload } from '../services/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
  isAdmin: boolean;
  isSafetyOfficer: boolean;
  isEmployee: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('safetrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('safetrack_token');
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const freshUser = await authService.getMe();
          setUser(freshUser);
          localStorage.setItem('safetrack_user', JSON.stringify(freshUser));
        } catch (err) {
          console.error('Session validation failed:', err);
          logout();
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (payload: LoginPayload) => {
    const res = await authService.login(payload);
    setToken(res.access_token);
    setUser(res.user);
    localStorage.setItem('safetrack_token', res.access_token);
    localStorage.setItem('safetrack_user', JSON.stringify(res.user));
  };

  const register = async (payload: RegisterPayload) => {
    const res = await authService.register(payload);
    setToken(res.access_token);
    setUser(res.user);
    localStorage.setItem('safetrack_token', res.access_token);
    localStorage.setItem('safetrack_user', JSON.stringify(res.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('safetrack_token');
    localStorage.removeItem('safetrack_user');
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const freshUser = await authService.getMe();
        setUser(freshUser);
        localStorage.setItem('safetrack_user', JSON.stringify(freshUser));
      } catch (err) {
        console.error('Error refreshing profile:', err);
      }
    }
  };

  const hasRole = (roles: UserRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const isAdmin = user?.role === 'admin';
  const isSafetyOfficer = user?.role === 'safety_officer';
  const isEmployee = user?.role === 'employee';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        refreshUser,
        hasRole,
        isAdmin,
        isSafetyOfficer,
        isEmployee,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
