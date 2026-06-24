/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart2, 
  FolderOpen, 
  Image as ImageIcon, 
  Film, 
  Tv, 
  Users, 
  BookOpen, 
  Settings, 
  Database,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { User } from '../types';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User;
  onBackToPublic: () => void;
}

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  user,
  onBackToPublic
}: AdminSidebarProps) {
  
  // Tabs with access permissions based on role
  // Admin: all tabs
  // Guru: dashboard, album, photo (dokumentasi), video
  // Operator: dashboard, slideshow, guestbook (buku tamu)
  const allTabs = [
    { id: 'dashboard', label: 'Ringkasan', icon: BarChart2, roles: ['admin', 'guru', 'operator'] },
    { id: 'albums', label: 'Kelola Album', icon: FolderOpen, roles: ['admin', 'guru'] },
    { id: 'photos', label: 'Kelola Foto', icon: ImageIcon, roles: ['admin', 'guru'] },
    { id: 'videos', label: 'Kelola Video', icon: Film, roles: ['admin', 'guru'] },
    { id: 'slideshow', label: 'Monitor Lobby', icon: Tv, roles: ['admin', 'operator'] },
    { id: 'guestbook', label: 'Buku Tamu', icon: BookOpen, roles: ['admin', 'operator'] },
    { id: 'users', label: 'Pengguna', icon: Users, roles: ['admin'] },
    { id: 'settings', label: 'Pengaturan Sekolah', icon: Settings, roles: ['admin'] },
    { id: 'backup', label: 'Backup & Database', icon: Database, roles: ['admin'] },
  ];

  // Filter tabs that the current user has access to
  const allowedTabs = allTabs.filter(tab => tab.roles.includes(user.role));

  const roleLabels: Record<string, string> = {
    admin: 'Administrator',
    guru: 'Tenaga Pendidik / Guru',
    operator: 'Operator Lobby'
  };

  return (
    <aside className="w-full lg:w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-300 no-print flex flex-col h-auto lg:h-[calc(100vh-80px)]">
      
      {/* Current User Role Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-900 dark:text-blue-300">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {user.name}
          </p>
          <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block">
            {roleLabels[user.role]}
          </span>
        </div>
      </div>

      {/* Main Navigation Menu */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {allowedTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`admin-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-blue-900 text-white shadow-md shadow-blue-900/10 dark:bg-blue-600'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Back to Public Site Footer link */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={onBackToPublic}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm font-semibold transition-colors shadow-sm"
          id="back-to-public-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Publik</span>
        </button>
      </div>

    </aside>
  );
}
