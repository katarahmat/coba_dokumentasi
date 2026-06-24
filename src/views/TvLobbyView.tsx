/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  Calendar as CalIcon, 
  MapPin, 
  Info, 
  Tv, 
  Volume2
} from 'lucide-react';
import { Photo, Video, SlideshowSettings, SchoolSettings } from '../types';

interface TvLobbyViewProps {
  photos: Photo[];
  videos: Video[];
  slideshowSettings: SlideshowSettings;
  schoolSettings: SchoolSettings;
}

export default function TvLobbyView({
  photos,
  videos,
  slideshowSettings,
  schoolSettings
}: TvLobbyViewProps) {
  
  // Combine photos and videos from selected albums
  const slides = React.useMemo(() => {
    const selected = slideshowSettings.selected_albums;
    
    const filteredPhotos = photos.filter(p => selected.includes(p.album_id))
      .map(p => ({ ...p, type: 'photo' as const }));
    
    const filteredVideos = videos.filter(v => selected.includes(v.album_id))
      .map(v => ({ ...v, type: 'video' as const, filename: v.filename }));
      
    // Combine and shuffle or sort by date
    const combined = [...filteredPhotos, ...filteredVideos];
    
    // Sort latest first
    return combined.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [photos, videos, slideshowSettings]);

  // States
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  // Video Ref
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const slideTimerRef = useRef<NodeJS.Timeout | null>(null);

  const activeSlide = slides[currentIndex];

  // 1. Digital Clock & Calendar update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      
      // format time: HH:MM:SS WIB
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setTimeStr(`${hours}:${minutes}:${seconds} WIB`);

      // format date: Hari, Tanggal Bulan Tahun
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      
      const dayName = days[now.getDay()];
      const dayNum = now.getDate();
      const monthName = months[now.getMonth()];
      const yearNum = now.getFullYear();
      setDateStr(`${dayName}, ${dayNum} ${monthName} ${yearNum}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 2. Automate slide change handler
  const nextSlide = () => {
    if (slides.length <= 1) return;
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  useEffect(() => {
    if (slides.length === 0) return;

    // Reset zoom state shortly after slide load for zoom effect
    const zoomTimeout = setTimeout(() => {
      setIsZoomed(true);
    }, 100);

    // If current slide is photo, advance after slideshowSettings.transition_speed (seconds)
    if (!activeSlide || activeSlide.type === 'photo') {
      const ms = (slideshowSettings.transition_speed || 10) * 1000;
      slideTimerRef.current = setTimeout(nextSlide, ms);
    }

    return () => {
      clearTimeout(zoomTimeout);
      if (slideTimerRef.current) {
        clearTimeout(slideTimerRef.current);
      }
    };
  }, [currentIndex, slides, slideshowSettings.transition_speed]);

  // 3. Handle video ended
  const handleVideoEnded = () => {
    nextSlide();
  };

  // 4. Handle video play on loaded
  useEffect(() => {
    if (activeSlide && activeSlide.type === 'video' && videoRef.current) {
      videoRef.current.play().catch(err => {
        console.warn('Lobby TV: video autoplay failed, trying muted...', err);
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().catch(e => console.error('Lobby TV: Video play block completely:', e));
        }
      });
    }
  }, [currentIndex, activeSlide]);

  return (
    <div className="fixed inset-0 z-100 bg-neutral-950 text-white flex flex-col justify-between overflow-hidden font-sans select-none no-print">
      
      {/* BACKGROUND TV LAYER */}
      <div className="absolute inset-0 z-0 bg-neutral-950 flex items-center justify-center">
        {slides.length === 0 ? (
          /* Empty slides default */
          <div className="text-center p-8 space-y-4">
            <Tv className="w-24 h-24 text-gray-700 mx-auto animate-pulse" />
            <h1 className="font-display font-extrabold text-2xl tracking-wider uppercase text-blue-400">SMAN 1 TELUK KUANTAN MONITOR TV</h1>
            <p className="text-xs text-gray-500 max-w-lg mx-auto">Tidak ada album yang terpilih untuk mode TV. Silakan masuk ke Dashboard Admin, pilih "Monitor Lobby", lalu tentukan album dokumentasi yang ingin diputar.</p>
          </div>
        ) : (
          /* Slide content rendering */
          <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
            
            {activeSlide.type === 'video' ? (
              <div className="relative w-full h-full bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  src={activeSlide.filename}
                  onEnded={handleVideoEnded}
                  className="w-full h-full object-contain"
                  autoPlay
                  controls={false}
                  playsInline
                />
                {/* Floating Volume Indicator Badge */}
                <div className="absolute top-6 left-6 bg-black/60 px-3.5 py-1.5 rounded-xl border border-white/10 text-[10px] font-bold tracking-wider uppercase flex items-center space-x-1.5 text-amber-400">
                  <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>Sinematik Video Berjalan</span>
                </div>
              </div>
            ) : (
              <div className="w-full h-full relative">
                <img
                  src={activeSlide.filename}
                  alt={activeSlide.title}
                  className={`w-full h-full object-cover transition-transform duration-[12000ms] ease-out ${
                    isZoomed ? 'scale-110' : 'scale-100'
                  }`}
                  referrerPolicy="no-referrer"
                />
                {/* Visual Dark Overlay Cover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/100 via-black/45 to-black/20" />
              </div>
            )}

          </div>
        )}
      </div>

      {/* TOP HEADER STATUS ROW (Clock, School identity, logo) */}
      <header className="relative z-10 w-full p-6 sm:p-8 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between">
        
        {/* School Name & logo */}
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white p-1 shadow-2xl border-2 border-amber-400">
            <img 
              src={schoolSettings.logo} 
              alt="Logo SMAN 1" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-lg sm:text-2xl tracking-tight leading-none text-white">
              {schoolSettings.school_name}
            </h1>
            <span className="text-xs sm:text-sm font-bold text-amber-400 uppercase tracking-wider block mt-1.5">
              {slideshowSettings.info_text || 'Digital Documentation Center'}
            </span>
          </div>
        </div>

        {/* Live Clock & Calendar block */}
        <div className="flex items-center space-x-6 bg-neutral-900/85 border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md">
          <div className="text-right">
            <span className="text-xs font-bold text-amber-400 block tracking-wider uppercase">
              {dateStr}
            </span>
            <span className="font-mono font-extrabold text-lg sm:text-2xl block text-white mt-0.5 tracking-tight">
              {timeStr}
            </span>
          </div>
          <div className="p-2 rounded-lg bg-blue-900/30 border border-blue-500/20 text-blue-400 shrink-0">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
        </div>

      </header>

      {/* BOTTOM SLIDE CAPTIONS PANEL */}
      {activeSlide && (
        <section className="relative z-10 p-8 sm:p-12 md:p-14 bg-gradient-to-t from-black/95 via-black/80 to-transparent flex flex-col space-y-4 max-w-5xl">
          
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-1 text-[10px] font-black bg-amber-500 text-blue-950 uppercase rounded tracking-wider font-display">
              {activeSlide.category}
            </span>
            <div className="flex items-center text-xs text-gray-400">
              <MapPin className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
              <span>{activeSlide.location}</span>
            </div>
            <div className="flex items-center text-xs text-gray-400">
              <CalIcon className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
              <span>{activeSlide.event_date}</span>
            </div>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight leading-none">
            {activeSlide.title}
          </h2>

          <p className="text-sm sm:text-lg text-gray-200 font-medium leading-relaxed max-w-4xl pt-1 italic">
            "{activeSlide.caption}"
          </p>

        </section>
      )}

      {/* FOOTER MARQUEE (RUNNING TEXT INFORMATION BAR) */}
      <footer className="relative z-10 w-full h-12 bg-blue-900 flex items-center overflow-hidden border-t-4 border-amber-500">
        <div className="bg-amber-500 text-blue-950 px-5 h-full flex items-center font-display font-black text-xs sm:text-sm tracking-wider uppercase shrink-0 z-20 shadow-2xl">
          <Info className="w-4 h-4 mr-2" />
          <span>Pengumuman</span>
        </div>
        
        {/* Continuous scrolling text */}
        <div className="w-full overflow-hidden z-10">
          <div className="animate-marquee whitespace-nowrap text-white font-medium text-xs sm:text-sm tracking-wide py-2 pr-10 inline-block">
            {slideshowSettings.running_text}
          </div>
        </div>

        {/* CSS for custom infinite marquee scroll animation */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes marquee {
            0% { transform: translate3d(100%, 0, 0); }
            100% { transform: translate3d(-100%, 0, 0); }
          }
          .animate-marquee {
            display: inline-block;
            animation: marquee 35s linear infinite;
          }
        `}} />
      </footer>

    </div>
  );
}
