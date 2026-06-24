/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FolderOpen, 
  Image as ImageIcon, 
  Film, 
  Users, 
  ArrowRight, 
  Sparkles,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Album, Photo, Video, SchoolSettings } from '../types';

interface HomeViewProps {
  albums: Album[];
  photos: Photo[];
  videos: Video[];
  visitorCount: number;
  schoolSettings: SchoolSettings;
  onNavigate: (view: string) => void;
  onSelectPhoto: (photo: Photo) => void;
}

export default function HomeView({
  albums,
  photos,
  videos,
  visitorCount,
  schoolSettings,
  onNavigate,
  onSelectPhoto
}: HomeViewProps) {
  
  // Banner Carousel State
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const slides = albums.slice(0, 3); // top 3 albums as highlight banners

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000); // changes every 6s
    return () => clearInterval(interval);
  }, [slides.length]);

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const stats = [
    { label: 'Album Dokumentasi', count: albums.length, icon: FolderOpen, color: 'text-blue-900 bg-blue-100 dark:bg-blue-950/45 dark:text-blue-400' },
    { label: 'Arsip Foto Kegiatan', count: photos.length, icon: ImageIcon, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/45 dark:text-amber-400' },
    { label: 'Video Publikasi', count: videos.length, icon: Film, color: 'text-blue-950 bg-blue-50 dark:bg-slate-900 dark:text-slate-300' },
    { label: 'Tamu Terdaftar', count: visitorCount, icon: Users, color: 'text-amber-500 bg-amber-50/60 dark:bg-amber-950/30 dark:text-amber-400' },
  ];

  return (
    <div className="space-y-12 pb-16 animate-fade-in bg-slate-50 dark:bg-gray-950 min-h-screen">
      
      {/* 1. Automated Banner Slideshow */}
      <section className="relative w-full max-w-7xl mx-auto rounded-2xl overflow-hidden shadow-lg h-[300px] sm:h-[400px] md:h-[480px] bg-slate-900 group border border-slate-200 dark:border-slate-800">
        {slides.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white">
            <Sparkles className="w-12 h-12 text-amber-400 mb-2 animate-pulse" />
            <h3 className="font-display font-bold text-lg">Selamat Datang di Portal Galeri</h3>
            <p className="text-sm text-gray-400 mt-1 max-w-md">Belum ada album yang terdaftar. Masuk ke panel administrator untuk membuat album pertama sekolah Anda.</p>
          </div>
        ) : (
          <>
            {slides.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  }`}
                >
                  {/* Background cover image */}
                  <img
                    src={slide.cover}
                    alt={slide.name}
                    className="w-full h-full object-cover scale-102 hover:scale-105 transition-transform duration-10000"
                    referrerPolicy="no-referrer"
                  />
                  {/* Backdrop Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-black/45 to-transparent" />
                  
                  {/* Slide details caption overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 md:p-14 text-white z-20 flex flex-col items-start max-w-3xl">
                    <span className="px-2.5 py-1 bg-amber-500 text-blue-950 rounded text-[10px] sm:text-xs font-bold tracking-wider uppercase mb-3">
                      Sorotan Album: {slide.category}
                    </span>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-none mb-3">
                      {slide.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed mb-4 sm:mb-6">
                      {slide.description}
                    </p>
                    <button
                      onClick={() => onNavigate('gallery')}
                      className="flex items-center space-x-2 py-2 px-5 bg-amber-500 hover:bg-amber-600 text-blue-900 font-bold text-xs uppercase tracking-wider rounded shadow-sm transition-all hover:translate-x-1"
                      id={`slide-btn-${slide.id}`}
                    >
                      <span>Lihat Album Lengkap</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Slider arrows controls */}
            {slides.length > 1 && (
              <>
                <button
                  onClick={handlePrevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  id="slide-arrow-prev"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  id="slide-arrow-next"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Indicator dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === activeSlide ? 'bg-amber-500 w-5' : 'bg-white/40'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* 2. School Info Snip & Welcome */}
      <section className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 px-4 sm:px-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
            Selamat Datang di Portal Dokumentasi Digital
          </h2>
          <p className="text-slate-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">
            {schoolSettings.about_us}
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('about')}
              className="text-blue-900 dark:text-blue-400 text-sm font-bold flex items-center space-x-1 hover:underline"
              id="read-profile-school-btn"
            >
              <span>Baca Profil Lengkap Sekolah</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Address card */}
        <div className="bg-blue-900 text-white p-6 sm:p-8 rounded-2xl shadow-sm flex flex-col justify-between border-b-4 border-amber-500">
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase block mb-1">
              Alamat Instansi
            </span>
            <h3 className="font-display font-bold text-lg mb-4 uppercase tracking-wider">
              SMAN 1 Teluk Kuantan
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed font-mono">
              {schoolSettings.school_address}
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[10px] text-amber-400 font-bold uppercase tracking-wider">
            <span>Kab. Kuantan Singingi</span>
            <span>Provinsi Riau</span>
          </div>
        </div>
      </section>

      {/* 3. Numerical School Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            const borderColors = [
              'border-l-4 border-blue-900',
              'border-l-4 border-amber-500',
              'border-l-4 border-blue-900',
              'border-l-4 border-amber-500',
            ];
            return (
              <div
                key={idx}
                className={`bg-white dark:bg-gray-900 ${borderColors[idx]} p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow flex items-center space-x-4 shrink-0`}
              >
                <div className={`p-2.5 rounded-lg ${stat.color} shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest leading-none mb-1.5">
                    {stat.label}
                  </p>
                  <span className="text-2xl sm:text-3xl font-black text-blue-900 dark:text-blue-400 tracking-tight leading-none">
                    {stat.count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Recent Media Documentation (Gallery Grid snippet) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
              Dokumentasi Terbaru
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">Arsip foto kegiatan dan momen bersejarah SMAN 1 Teluk Kuantan.</p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="flex items-center space-x-1 text-xs font-bold text-blue-900 dark:text-amber-400 hover:underline uppercase tracking-wider"
            id="view-all-gallery-home"
          >
            <span>Lihat Semua Album</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {photos.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
            Belum ada dokumentasi terunggah.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {photos.slice(0, 4).map((photo) => {
              const isOsn = photo.category.toLowerCase().includes('osn') || photo.category.toLowerCase().includes('p5');
              return (
                <div
                  key={photo.id}
                  onClick={() => onSelectPhoto(photo)}
                  className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer group"
                  id={`recent-photo-card-${photo.id}`}
                >
                  {/* Image thumb */}
                  <div className="relative aspect-4/3 bg-slate-100 dark:bg-gray-950 overflow-hidden">
                    <img
                      src={photo.filename}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-transparent to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className={`absolute bottom-2 left-2 px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider z-20 ${
                      isOsn 
                        ? 'bg-amber-500 text-blue-900' 
                        : 'bg-blue-900 text-white'
                    }`}>
                      {photo.category}
                    </span>
                  </div>
                  
                  {/* Meta details body */}
                  <div className="p-4 space-y-1.5 bg-white dark:bg-gray-900">
                    <h3 className="font-display font-bold text-sm text-slate-800 dark:text-gray-100 line-clamp-1 leading-snug group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1 leading-relaxed">
                      "{photo.caption}"
                    </p>
                    
                    <p className="text-[10px] text-slate-400 italic font-mono pt-1 border-t border-slate-100 dark:border-slate-800/60">
                      Lokasi: {photo.location} • {photo.event_date}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
