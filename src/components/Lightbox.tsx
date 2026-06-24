/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Download, 
  Share2, 
  Calendar, 
  MapPin, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut 
} from 'lucide-react';
import { Photo } from '../types';

interface LightboxProps {
  media: Photo;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function Lightbox({
  media,
  onClose,
  onPrev,
  onNext
}: LightboxProps) {
  const [zoom, setZoom] = useState<number>(1);

  // Keyboard navigation helpers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  // Handle image zoom
  const handleZoomIn = () => setZoom(z => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.25, 1));

  // Handle share via WhatsApp
  const handleShareWhatsApp = () => {
    const text = `*${media.title}* - SMAN 1 Teluk Kuantan Digital Documentation Center\n\n"${media.caption}"\n\nLokasi: ${media.location}\nTanggal: ${media.event_date}\n\nBuka dokumentasi lengkap di: ${window.location.origin}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Check if media is video
  const isVideo = media.filename.endsWith('.mp4') || media.filename.includes('mixkit.co');

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col md:flex-row backdrop-blur-sm animate-fade-in no-print">
      
      {/* Media Window Column (Flex center) */}
      <div className="flex-1 relative flex items-center justify-center p-4 min-h-[50vh] md:min-h-0 bg-neutral-950">
        
        {/* Floating Top Controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center space-x-2">
          {!isVideo && (
            <>
              <button 
                onClick={handleZoomIn} 
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Perbesar"
                id="lightbox-zoom-in"
              >
                <ZoomIn className="w-5 h-5" />
              </button>
              <button 
                onClick={handleZoomOut} 
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Perkecil"
                id="lightbox-zoom-out"
              >
                <ZoomOut className="w-5 h-5" />
              </button>
            </>
          )}
          <button 
            onClick={onClose} 
            className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors border border-white/10"
            title="Tutup (Esc)"
            id="lightbox-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Previous Button */}
        {onPrev && (
          <button
            onClick={onPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-15 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/10 transition-transform active:scale-95"
            title="Sebelumnya"
            id="lightbox-prev"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Media Container */}
        <div className="w-full h-full flex items-center justify-center overflow-hidden">
          {isVideo ? (
            <video 
              src={media.filename} 
              controls 
              autoPlay
              className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
              style={{ transform: `scale(${zoom})` }}
            />
          ) : (
            <img 
              src={media.filename} 
              alt={media.title} 
              className="max-w-full max-h-[85vh] object-contain transition-transform duration-250 ease-out rounded-sm shadow-2xl"
              style={{ transform: `scale(${zoom})` }}
              referrerPolicy="no-referrer"
            />
          )}
        </div>

        {/* Next Button */}
        {onNext && (
          <button
            onClick={onNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-15 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/10 transition-transform active:scale-95"
            title="Berikutnya"
            id="lightbox-next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Metadata Detail Sidebar (Desktop-right or Mobile-bottom) */}
      <div className="w-full md:w-96 bg-white dark:bg-gray-900 border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-800 p-6 flex flex-col justify-between overflow-y-auto shrink-0 transition-colors duration-300">
        <div className="space-y-6">
          
          {/* Header Title */}
          <div>
            <span className="inline-block px-2.5 py-1 text-[10px] font-bold text-blue-900 bg-blue-100 dark:text-blue-300 dark:bg-blue-950 uppercase rounded-md tracking-wider">
              {media.category}
            </span>
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white mt-2 leading-snug">
              {media.title}
            </h2>
            <span className="text-xs text-gray-400 block mt-1">
              Diunggah oleh: <span className="font-semibold text-gray-600 dark:text-gray-300">@{media.uploaded_by}</span>
            </span>
          </div>

          {/* Activity Description */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Caption / Deskripsi Kegiatan</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-100 dark:border-gray-850">
              "{media.caption}"
            </p>
          </div>

          {/* Meta Details List */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4 mr-3 text-amber-500 shrink-0" />
              <span>Tanggal: <strong className="text-gray-900 dark:text-white font-medium">{media.event_date}</strong></span>
            </div>
            
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="w-4 h-4 mr-3 text-amber-500 shrink-0" />
              <span>Lokasi: <strong className="text-gray-900 dark:text-white font-medium">{media.location}</strong></span>
            </div>

            {media.teacher && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <User className="w-4 h-4 mr-3 text-amber-500 shrink-0" />
                <span>Guru Pembimbing: <strong className="text-gray-900 dark:text-white font-medium">{media.teacher}</strong></span>
              </div>
            )}

            {media.person_in_charge && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <User className="w-4 h-4 mr-3 text-amber-500 shrink-0" />
                <span>Penanggung Jawab: <strong className="text-gray-900 dark:text-white font-medium">{media.person_in_charge}</strong></span>
              </div>
            )}
          </div>

          {/* Photo Tags */}
          {media.tags && media.tags.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tagging</h3>
              <div className="flex flex-wrap gap-1.5">
                {media.tags.map((tag, idx) => (
                  <span 
                    key={idx} 
                    className="px-2.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-md"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Action Buttons Footer */}
        <div className="mt-8 pt-4 border-t border-gray-100 dark:border-gray-850 flex space-x-3">
          <a
            href={media.filename}
            download={`${media.title.toLowerCase().replace(/\s+/g, '_')}.jpg`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl font-semibold text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850 text-gray-700 dark:text-gray-300 transition-colors shadow-sm"
            id="lightbox-download"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </a>
          
          <button
            onClick={handleShareWhatsApp}
            className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl font-semibold text-sm bg-green-600 hover:bg-green-700 text-white transition-all shadow-md shadow-green-600/10 hover:shadow-green-700/20 active:scale-95"
            id="lightbox-share-wa"
          >
            <Share2 className="w-4 h-4" />
            <span>Kirim WA</span>
          </button>
        </div>

      </div>

    </div>
  );
}
