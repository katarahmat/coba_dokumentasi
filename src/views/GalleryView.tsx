/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  ChevronRight,
  BookOpen,
  FolderOpen
} from 'lucide-react';
import { Album, Photo } from '../types';

interface GalleryViewProps {
  albums: Album[];
  photos: Photo[];
  onSelectPhoto: (photo: Photo) => void;
}

const CATEGORIES = [
  'Semua Kategori',
  'Akademik',
  'OSIS',
  'Ekstrakurikuler',
  'P5',
  'Prestasi',
  'Upacara',
  'Kunjungan',
  'OSN',
  'Guru',
  'Lomba',
  'Kegiatan lainnya'
];

export default function GalleryView({
  albums,
  photos,
  onSelectPhoto
}: GalleryViewProps) {
  
  // States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua Kategori');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  // Months labels in Indonesian
  const monthNames = [
    { value: '01', label: 'Januari' },
    { value: '02', label: 'Februari' },
    { value: '03', label: 'Maret' },
    { value: '04', label: 'April' },
    { value: '05', label: 'Mei' },
    { value: '06', label: 'Juni' },
    { value: '07', label: 'Juli' },
    { value: '08', label: 'Agustus' },
    { value: '09', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' }
  ];

  // Derive unique years from photos
  const years = useMemo(() => {
    const list = photos.map(p => p.event_date.split('-')[0]).filter(Boolean);
    return Array.from(new Set(list)).sort((a, b) => b.localeCompare(a));
  }, [photos]);

  // Main Filter & intelligent full text search logic
  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      // 1. Search Query filter (matches Title, Caption, Tag, Location, Teacher, PIC)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const inTitle = photo.title.toLowerCase().includes(query);
        const inCaption = photo.caption.toLowerCase().includes(query);
        const inLocation = photo.location.toLowerCase().includes(query);
        const inTeacher = photo.teacher ? photo.teacher.toLowerCase().includes(query) : false;
        const inPIC = photo.person_in_charge ? photo.person_in_charge.toLowerCase().includes(query) : false;
        const inTags = photo.tags.some(tag => tag.toLowerCase().includes(query));
        const inCategory = photo.category.toLowerCase().includes(query);
        
        if (!inTitle && !inCaption && !inLocation && !inTeacher && !inPIC && !inTags && !inCategory) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== 'Semua Kategori' && photo.category !== selectedCategory) {
        return false;
      }

      // 3. Album Filter
      if (selectedAlbumId !== 'all' && photo.album_id !== selectedAlbumId) {
        return false;
      }

      // 4. Year Filter
      if (selectedYear !== 'all') {
        const photoYear = photo.event_date.split('-')[0];
        if (photoYear !== selectedYear) return false;
      }

      // 5. Month Filter
      if (selectedMonth !== 'all') {
        const photoMonth = photo.event_date.split('-')[1];
        if (photoMonth !== selectedMonth) return false;
      }

      return true;
    });
  }, [photos, searchQuery, selectedCategory, selectedAlbumId, selectedYear, selectedMonth]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-fade-in space-y-8">
      
      {/* Title Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
          <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
          Galeri Dokumentasi Sekolah
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">Sistem pencarian cerdas dokumentasi, arsip, dan laporan kegiatan sekolah.</p>
      </div>

      {/* Advanced Search & Filtering Panel */}
      <section className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-4">
        
        {/* Search Input field */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari dokumentasi (cth: 'OSN', 'Pramuka', 'Hari Guru', 'P5', 'Informatika')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-gray-950 focus:bg-white dark:focus:bg-gray-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-900 dark:focus:ring-blue-600 text-gray-800 dark:text-white transition-colors"
            id="gallery-search-input"
          />
        </div>

        {/* Dropdowns Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          
          {/* 1. Album Selection Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Album Kegiatan</label>
            <div className="relative">
              <select
                value={selectedAlbumId}
                onChange={(e) => setSelectedAlbumId(e.target.value)}
                className="w-full py-2 px-3 rounded-lg border border-gray-200 dark:border-gray-800 text-xs bg-gray-50 dark:bg-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-900 dark:focus:ring-blue-600 text-gray-800 dark:text-white"
                id="gallery-filter-album"
              >
                <option value="all">Semua Album ({albums.length})</option>
                {albums.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Category Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Kategori</label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full py-2 px-3 rounded-lg border border-gray-200 dark:border-gray-800 text-xs bg-gray-50 dark:bg-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-900 dark:focus:ring-blue-600 text-gray-800 dark:text-white"
                id="gallery-filter-category"
              >
                {CATEGORIES.map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Year Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Tahun Kegiatan</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-gray-200 dark:border-gray-800 text-xs bg-gray-50 dark:bg-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-900 dark:focus:ring-blue-600 text-gray-800 dark:text-white"
              id="gallery-filter-year"
            >
              <option value="all">Semua Tahun</option>
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* 4. Month Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">Bulan Kegiatan</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-gray-200 dark:border-gray-800 text-xs bg-gray-50 dark:bg-gray-950 focus:outline-none focus:ring-1 focus:ring-blue-900 dark:focus:ring-blue-600 text-gray-800 dark:text-white"
              id="gallery-filter-month"
            >
              <option value="all">Semua Bulan</option>
              {monthNames.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

        </div>

      </section>

      {/* Main Grid View */}
      {filteredPhotos.length === 0 ? (
        <div className="py-20 text-center bg-gray-50 dark:bg-gray-950 border border-dashed border-gray-250 dark:border-gray-800 rounded-2xl flex flex-col items-center justify-center space-y-3">
          <FolderOpen className="w-12 h-12 text-gray-400" />
          <h3 className="font-display font-bold text-gray-700 dark:text-gray-300">Tidak ada dokumentasi ditemukan</h3>
          <p className="text-xs text-gray-500 max-w-sm">Coba bersihkan pencarian atau ubah pengaturan filter kategori untuk menemukan hasil yang Anda inginkan.</p>
          {(searchQuery || selectedCategory !== 'Semua Kategori' || selectedAlbumId !== 'all' || selectedYear !== 'all' || selectedMonth !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Semua Kategori');
                setSelectedAlbumId('all');
                setSelectedYear('all');
                setSelectedMonth('all');
              }}
              className="py-1.5 px-3.5 bg-blue-900 text-white font-semibold text-xs rounded-lg hover:bg-blue-950"
              id="clear-all-filters-btn"
            >
              Reset Semua Filter
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <span className="text-xs font-semibold text-gray-500 block">
            Menampilkan <strong className="text-gray-800 dark:text-white">{filteredPhotos.length}</strong> hasil pencarian
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPhotos.map((photo) => {
              const isOsn = photo.category.toLowerCase().includes('osn') || photo.category.toLowerCase().includes('p5');
              return (
                <div
                  key={photo.id}
                  onClick={() => onSelectPhoto(photo)}
                  className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer group"
                  id={`gallery-photo-card-${photo.id}`}
                >
                  {/* Image panel */}
                  <div className="relative aspect-4/3 bg-slate-50 dark:bg-gray-950 overflow-hidden">
                    <img
                      src={photo.filename}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-transparent to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className={`absolute bottom-2.5 left-2.5 px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider backdrop-blur-xs z-20 ${
                      isOsn 
                        ? 'bg-amber-500 text-blue-900' 
                        : 'bg-blue-900 text-white'
                    }`}>
                      {photo.category}
                    </span>
                  </div>
                  
                  {/* Meta text body */}
                  <div className="p-4 space-y-1.5 bg-white dark:bg-gray-900">
                    <h3 className="font-display font-extrabold text-sm text-slate-800 dark:text-gray-100 line-clamp-1 leading-snug group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1 leading-relaxed">
                      "{photo.caption}"
                    </p>
                    
                    {/* Footer metadata line */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                      <div className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1 text-amber-500 shrink-0" />
                        <span>{photo.event_date}</span>
                      </div>
                      <div className="flex items-center max-w-[50%] truncate">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-amber-500 shrink-0" />
                        <span className="truncate">{photo.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
