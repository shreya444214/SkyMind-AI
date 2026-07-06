'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import {
  BarChart3,
  Activity,
  Map,
  Plane,
  Users,
  Shield,
  Wrench,
  Briefcase,
  MessageSquare,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
  Database,
  Cloud,
} from 'lucide-react';

const navLinks = [
  {
    name: 'Executive Dashboard',
    path: '/executive',
    icon: BarChart3,
    roles: ['admin', 'ops_manager', 'analyst', 'operations manager', 'data analyst'],
  },
  {
    name: 'Operations Dashboard',
    path: '/operations',
    icon: Activity,
    roles: ['admin', 'ops_manager', 'operations manager'],
  },
  {
    name: 'Flight Map',
    path: '/map',
    icon: Map,
    roles: ['admin', 'ops_manager', 'analyst', 'operations manager', 'data analyst'],
  },
  {
    name: 'Flight Management',
    path: '/flights',
    icon: Plane,
    roles: ['all'],
  },
  {
    name: 'Passengers',
    path: '/passengers',
    icon: Users,
    roles: ['support', 'admin', 'customer support'],
  },
  {
    name: 'Crew Management',
    path: '/crew',
    icon: Shield,
    roles: ['ops_manager', 'admin', 'operations manager'],
  },
  {
    name: 'Aircraft Fleet',
    path: '/aircraft',
    icon: Wrench,
    roles: ['maint', 'ops_manager', 'admin', 'maintenance engineer', 'operations manager'],
  },
  {
    name: 'Baggage Analytics',
    path: '/baggage',
    icon: Briefcase,
    roles: ['support', 'admin', 'customer support'],
  },
  {
    name: 'Customer Feedback',
    path: '/feedback',
    icon: MessageSquare,
    roles: ['support', 'admin', 'customer support'],
  },
  {
    name: 'Data Import',
    path: '/import',
    icon: Database,
    roles: ['admin', 'ops_manager', 'analyst', 'operations manager', 'data analyst'],
  },
  {
    name: 'Live Data Sources',
    path: '/data-sources',
    icon: Database,
    roles: ['all'],
  },
  {
    name: 'Digital Twin',
    path: '/digital-twin',
    icon: Activity,
    roles: ['all'],
  },
  {
    name: 'AI Simulator',
    path: '/simulator',
    icon: Activity,
    roles: ['all'],
  },
  {
    name: 'AutoML & Forecast',
    path: '/forecasting',
    icon: BarChart3,
    roles: ['all'],
  },
  {
    name: 'IoT Telemetry',
    path: '/iot',
    icon: Activity,
    roles: ['all'],
  },
  {
    name: 'Sustainability',
    path: '/sustainability',
    icon: Activity,
    roles: ['all'],
  },
  {
    name: 'AWS Cloud Control',
    path: '/aws',
    icon: Cloud,
    roles: ['all'],
  },
  {
    name: 'About AeroIntel',
    path: '/about',
    icon: Settings,
    roles: ['all'],
  },
  {
    name: 'Settings',
    path: '/settings',
    icon: Settings,
    roles: ['all'],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUiStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const userRole = user?.role || '';

  const hasAccess = (allowedRoles: string[]) => {
    if (allowedRoles.includes('all')) return true;
    const normalizedUserRole = userRole.toLowerCase().trim();
    return allowedRoles.some((role) => {
      const normRole = role.toLowerCase().trim();
      return (
        normalizedUserRole === normRole ||
        (normRole === 'ops_manager' &&
          (normalizedUserRole === 'ops' ||
            normalizedUserRole === 'ops_manager' ||
            normalizedUserRole === 'operations manager' ||
            normalizedUserRole === 'operations_manager')) ||
        (normRole === 'analyst' &&
          (normalizedUserRole === 'analyst' ||
            normalizedUserRole === 'data analyst' ||
            normalizedUserRole === 'data_analyst')) ||
        (normRole === 'maint' &&
          (normalizedUserRole === 'maint' ||
            normalizedUserRole === 'maintenance' ||
            normalizedUserRole === 'maintenance engineer' ||
            normalizedUserRole === 'maintenance_engineer')) ||
        (normRole === 'support' &&
          (normalizedUserRole === 'support' ||
            normalizedUserRole === 'customer support' ||
            normalizedUserRole === 'customer_support')) ||
        (normRole === 'dispatch' &&
          (normalizedUserRole === 'dispatch' ||
            normalizedUserRole === 'flight dispatcher' ||
            normalizedUserRole === 'flight_dispatcher'))
      );
    });
  };

  const filteredLinks = navLinks.filter((link) => hasAccess(link.roles));

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 260 : 72 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed top-0 left-0 bottom-0 z-40 bg-[#16213e] border-r border-white/5 flex flex-col justify-between overflow-hidden shadow-2xl"
    >
      {/* Top Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/5">
          <Link href="/executive" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#8D1B3D] to-[#C5A871] flex items-center justify-center shrink-0">
              <Plane className="w-5 h-5 text-white animate-pulse-slow" />
            </div>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-heading font-bold text-lg text-white tracking-wider"
              >
                Sky<span className="text-[#C5A871]">Mind</span>
              </motion.span>
            )}
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 max-h-[calc(100vh-180px)] overflow-y-auto overflow-x-hidden">
          {filteredLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.path;

            return (
              <Link key={link.path} href={link.path} title={link.name}>
                <div
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all group relative cursor-pointer ${
                    isActive
                      ? 'bg-[#8D1B3D] text-white border-l-4 border-[#C5A871]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border-l-4 border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#C5A871]' : 'text-slate-400 group-hover:text-white'}`}
                  />
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="truncate font-sans"
                    >
                      {link.name}
                    </motion.span>
                  )}
                  {/* Tooltip for collapsed mode */}
                  {!sidebarOpen && (
                    <div className="absolute left-16 bg-[#0c1b33] text-white text-xs px-2.5 py-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10 z-50 shadow-md">
                      {link.name}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer User Profile & Collapse Toggle */}
      <div className="border-t border-white/5 p-3 space-y-3 bg-[#0c1b33]/45">
        {/* User Card */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-slate-400" />
              )}
            </div>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col min-w-0"
              >
                <span className="text-xs font-semibold text-white truncate leading-none">
                  {user?.full_name || 'Guest User'}
                </span>
                <span className="text-[10px] text-slate-400 mt-1.5 capitalize truncate bg-white/5 border border-white/10 px-1.5 py-0.5 rounded w-max">
                  {user?.role?.replace('_', ' ') || 'Guest'}
                </span>
              </motion.div>
            )}
          </div>

          {sidebarOpen && (
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Collapsed mode logout */}
        {!sidebarOpen && (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-5 h-5 text-slate-400 hover:text-white" />
          </button>
        )}

        {/* Sidebar Toggle button inside sidebar footer */}
        <div className="flex justify-end">
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-1 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
