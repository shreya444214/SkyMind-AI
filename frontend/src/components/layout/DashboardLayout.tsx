'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { token } = useAuthStore();
  const { sidebarOpen } = useUiStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !token) {
      router.push('/login');
    }
  }, [mounted, token, router]);

  // Loading state during auth check
  if (!mounted || !token) {
    return (
      <div className="min-h-screen bg-[#0C1B33] flex flex-col items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 rounded-2xl glass flex items-center justify-center border border-white/10"
        >
          <Plane className="w-8 h-8 text-[#C5A871]" />
        </motion.div>
        <span className="text-[#C5A871] text-xs mt-4 font-sans tracking-widest uppercase">
          Verifying Credentials...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0C1B33] flex text-[#f1f5f9] overflow-x-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <motion.div
        animate={{ paddingLeft: sidebarOpen ? 260 : 72 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="flex-1 flex flex-col min-w-0"
      >
        {/* Top Navbar */}
        <Navbar />

        {/* Main Content Body */}
        <main className="flex-1 p-5 sm:p-8 relative">
          {/* Subtle Qatar Airways colors ambient background glows */}
          <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#8D1B3D]/5 rounded-full blur-[100px] pointer-events-none z-0" />
          <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-[#C5A871]/5 rounded-full blur-[100px] pointer-events-none z-0" />

          {/* Animate Page Transitions */}
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative z-10"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </motion.div>
    </div>
  );
}
