/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Play, 
  Search, 
  Film, 
  Calendar, 
  Clock, 
  X,
  MapPin,
  Share2
} from 'lucide-react';
import { Video } from '../types';

interface VideoViewProps {
  videos: Video[];
}

export default function VideoView({
  videos
}: VideoViewProps) {
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);

  // Filter video list based on title, caption or tags
  const filteredVideos = useMemo(() => {
    return videos.filter(video => {
      if (searchQuery.trim() === '') return true;
      const q = searchQuery.toLowerCase();
      const matchTitle = video.title.toLowerCase().includes(q);
      const matchCaption = video.caption.toLowerCase().includes(q);
      const matchLocation = video.location ? video.location.toLowerCase().includes(q) : false;
      const matchTags = video.tags.some(t => t.toLowerCase().includes(q));
      return matchTitle || matchCaption || matchLocation || matchTags;
    });
  }, [videos, searchQuery]);

  // Handle share via WhatsApp
  const handleShareVideo = (video: Video) => {
    const text = `*Tonton Video SMAN 1 Teluk Kuantan:* ${video.title}\n\n"${video.caption}"\n\nTautan: ${video.filename}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-fade-in space-y-8">
      
      {/* Title Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
          <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
          Galeri Video Publikasi
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">Dokumentasi sinematik kegiatan, profil, lomba, dan prestasi SMAN 1 Teluk Kuantan.</p>
      </div>

      {/* Search Filter Panel */}
      <section className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari video kegiatan sekolah (cth: 'Profil', 'Sinematik', 'Hari Guru')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-gray-950 focus:bg-white dark:focus:bg-gray-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-900 dark:focus:ring-blue-600 text-gray-800 dark:text-white transition-colors"
            id="video-search-input"
          />
        </div>
      </section>

      {/* Videos Grid */}
      {filteredVideos.length === 0 ? (
        <div className="py-20 text-center bg-gray-50 dark:bg-gray-950 border border-dashed border-gray-255 dark:border-gray-800 rounded-2xl flex flex-col items-center justify-center space-y-3">
          <Film className="w-12 h-12 text-gray-400" />
          <h3 className="font-display font-bold text-gray-700 dark:text-gray-300">Video tidak ditemukan</h3>
          <p className="text-xs text-gray-500 max-w-sm">Cari dengan istilah lain atau tambahkan video baru melalui portal admin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group"
              id={`video-card-${video.id}`}
            >
              {/* Thumbnail Container */}
              <div 
                onClick={() => setActiveVideo(video)}
                className="relative aspect-video bg-neutral-950 cursor-pointer overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 to-transparent z-10" />
                <div className="absolute inset-0 flex items-center justify-center z-20 group-hover:scale-110 transition-transform duration-300">
                  <div className="w-12 h-12 rounded-full bg-amber-500 hover:bg-amber-600 text-blue-900 flex items-center justify-center shadow-md">
                    <Play className="w-5 h-5 fill-blue-900 ml-0.5" />
                  </div>
                </div>
                
                {/* Duration Tag */}
                <span className="absolute bottom-3 right-3 z-20 px-2 py-0.5 text-[10px] font-bold bg-blue-900/90 text-white rounded font-mono flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{video.duration}</span>
                </span>

                {/* Simulated Thumbnail */}
                <div className="w-full h-full flex items-center justify-center bg-blue-900/10 text-blue-900 dark:text-blue-300 font-display font-bold text-xs uppercase tracking-widest">
                  <Film className="w-8 h-8 opacity-20 mr-2" />
                  <span>PREVIEW VIDEO</span>
                </div>
              </div>

              {/* Detail Info Block */}
              <div className="p-4 space-y-2 bg-white dark:bg-gray-900">
                <h3 
                  onClick={() => setActiveVideo(video)}
                  className="font-display font-bold text-sm text-slate-800 dark:text-gray-100 line-clamp-1 leading-snug hover:text-blue-900 dark:hover:text-blue-400 cursor-pointer"
                >
                  {video.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  "{video.caption}"
                </p>

                {/* Sub Metadata rows */}
                <div className="pt-3 border-t border-gray-100 dark:border-gray-850 flex items-center justify-between text-[10px] text-gray-400">
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-amber-500" />
                    <span>{video.event_date}</span>
                  </div>
                  <div className="flex items-center max-w-[50%] truncate">
                    <MapPin className="w-3.5 h-3.5 mr-1 text-amber-500" />
                    <span className="truncate">{video.location}</span>
                  </div>
                </div>

                {/* Share toolbar */}
                <div className="pt-2.5 flex justify-end">
                  <button
                    onClick={() => handleShareVideo(video)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 text-xs text-green-600 hover:text-green-700 bg-green-50 dark:bg-green-950/20 hover:bg-green-100 rounded-lg font-semibold transition-colors"
                    id={`share-vid-${video.id}`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Bagikan WA</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Interactive Floating Video Player Overlay Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-4xl bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-800">
            {/* Top Close Button */}
            <div className="absolute top-4 right-4 z-20">
              <button 
                onClick={() => setActiveVideo(null)} 
                className="p-2.5 rounded-full bg-black/55 hover:bg-black/85 text-white border border-white/10 transition-colors"
                id="close-video-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Body */}
            <div className="aspect-video bg-black w-full">
              <video 
                src={activeVideo.filename} 
                controls 
                autoPlay 
                className="w-full h-full object-contain"
              />
            </div>

            {/* Title & Metadata block underneath player */}
            <div className="p-6 bg-white dark:bg-gray-900 border-t border-gray-150 dark:border-gray-800">
              <h2 className="text-lg font-display font-extrabold text-gray-900 dark:text-white leading-snug">
                {activeVideo.title}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 italic leading-relaxed">
                "{activeVideo.caption}"
              </p>
              
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-850 grid grid-cols-2 gap-4 text-xs text-gray-500">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-amber-500" />
                  <span>Tanggal Kegiatan: <strong className="text-gray-800 dark:text-white">{activeVideo.event_date}</strong></span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-amber-500" />
                  <span>Lokasi: <strong className="text-gray-800 dark:text-white">{activeVideo.location}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
