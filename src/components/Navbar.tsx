/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Camera, Film, Image as ImageIcon, Info, Layout, LogIn, LogOut, Moon, Sun, Tv, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  user: User | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  schoolLogo: string;
  schoolName: string;
}

export default function Navbar({
  currentView,
  onNavigate,
  darkMode,
  setDarkMode,
  user,
  onLogout,
  onOpenLogin,
  schoolLogo,
  schoolName
}: NavbarProps) {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toTimeString().split(' ')[0]);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: 'home', label: 'Beranda', icon: Layout },
    { id: 'gallery', label: 'Galeri', icon: ImageIcon },
    { id: 'videos', label: 'Video', icon: Film },
    { id: 'slideshow', label: 'Lobby TV', icon: Tv },
    { id: 'guestbook', label: 'Buku Tamu', icon: Camera },
    { id: 'about', label: 'Tentang', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-blue-900 border-b-4 border-amber-500 text-white transition-colors duration-300 no-print shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => onNavigate('home')} 
            className="flex items-center space-x-3 cursor-pointer group"
            id="brand-logo"
          >
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 border-2 border-amber-400 overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-blue-800 rounded-full flex items-center justify-center p-0.5 overflow-hidden">
                {schoolLogo ? (
                  <img 
                    src={schoolLogo} 
                    alt="Logo SMAN 1" 
                    className="w-full h-full object-contain rounded-full"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-[10px] text-amber-400 font-bold tracking-tighter leading-none">SMAN 1</div>
                )}
              </div>
            </div>
            <div>
              <h1 className="font-display font-extrabold text-sm sm:text-base tracking-tight text-white uppercase leading-none">
                SMAN 1 TELUK KUANTAN
              </h1>
              <span className="text-[10px] font-semibold text-amber-400 tracking-[0.2em] uppercase block mt-1">
                Digital Documentation Center
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {menuItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? 'text-amber-400 border-b-2 border-amber-400 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions Menu */}
          <div className="flex items-center space-x-3">
            {/* Live Clock Widget */}
            {timeStr && (
              <div className="hidden lg:block bg-blue-800 rounded-lg px-3 py-1.5 text-xs border border-blue-700 font-mono text-white tracking-widest">
                {timeStr}
              </div>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-blue-800 hover:bg-blue-700 border border-blue-700 text-white transition-colors"
              aria-label="Toggle theme"
              id="theme-toggler"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
            </button>

            {/* Auth Session Button */}
            {user ? (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button
                  onClick={() => onNavigate('admin')}
                  className="hidden sm:flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-blue-900 px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider shadow-sm transition-all duration-200"
                  id="nav-to-admin"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Panel Admin</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-2 sm:px-3 sm:py-2 rounded-md border border-red-500 bg-red-600/10 hover:bg-red-600/20 text-red-300 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-colors"
                  aria-label="Logout"
                  id="logout-btn"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="bg-amber-500 hover:bg-amber-600 text-blue-900 px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm"
                id="login-btn-nav"
              >
                <span>Masuk Admin</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (Super high usability for handhelds!) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-blue-800 bg-blue-900 px-2 py-2 flex justify-around items-center transition-colors">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center space-y-0.5 px-3 py-1 rounded-md text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-amber-400'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className="text-[9px] uppercase tracking-wider font-semibold">{item.label}</span>
            </button>
          );
        })}
        {user && (
          <button
            onClick={() => onNavigate('admin')}
            className={`flex flex-col items-center justify-center space-y-0.5 px-3 py-1 rounded-md text-[10px] font-medium transition-colors ${
              currentView === 'admin'
                ? 'text-amber-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserIcon className="w-4.5 h-4.5" />
            <span className="text-[9px] uppercase tracking-wider font-semibold">Admin</span>
          </button>
        )}
      </div>
    </header>
  );
}
