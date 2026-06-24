/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  FolderOpen, 
  Image as ImageIcon, 
  Film, 
  Users, 
  Plus, 
  Trash2, 
  Edit, 
  Download, 
  Upload, 
  BookOpen, 
  Tv, 
  Settings as SettingsIcon, 
  Database,
  Calendar,
  MapPin,
  CheckCircle,
  QrCode,
  FileText,
  Printer,
  ShieldCheck,
  User as UserIcon,
  HelpCircle,
  FileCheck
} from 'lucide-react';
import { 
  Album, 
  Photo, 
  Video, 
  Guestbook, 
  SlideshowSettings, 
  SchoolSettings, 
  ActivityLog, 
  DashboardStats,
  User,
  UserRole
} from '../types';
import ActivityChart from '../components/ActivityChart';

interface AdminDashboardViewProps {
  user: User;
  stats: DashboardStats;
  albums: Album[];
  photos: Photo[];
  videos: Video[];
  guests: Guestbook[];
  slideshowSettings: SlideshowSettings;
  schoolSettings: SchoolSettings;
  logs: ActivityLog[];
  
  // Handlers
  onAddAlbum: (data: Omit<Album, 'id' | 'created_at'>) => Promise<boolean>;
  onEditAlbum: (id: string, data: Partial<Album>) => Promise<boolean>;
  onDeleteAlbum: (id: string) => Promise<boolean>;
  
  onAddPhoto: (data: any) => Promise<boolean>;
  onDeletePhoto: (id: string) => Promise<boolean>;
  
  onAddVideo: (data: any) => Promise<boolean>;
  onDeleteVideo: (id: string) => Promise<boolean>;
  
  onUpdateSlideshowSettings: (data: Partial<SlideshowSettings>) => Promise<boolean>;
  onUpdateSchoolSettings: (data: Partial<SchoolSettings>) => Promise<boolean>;
  onRestoreDb: (data: any) => Promise<boolean>;
}

export default function AdminDashboardView({
  user,
  stats,
  albums,
  photos,
  videos,
  guests,
  slideshowSettings,
  schoolSettings,
  logs,
  
  onAddAlbum,
  onEditAlbum,
  onDeleteAlbum,
  onAddPhoto,
  onDeletePhoto,
  onAddVideo,
  onDeleteVideo,
  onUpdateSlideshowSettings,
  onUpdateSchoolSettings,
  onRestoreDb
}: AdminDashboardViewProps) {
  
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // --- SUB-STATES ---
  // Albums Form State
  const [showAlbumForm, setShowAlbumForm] = useState<boolean>(false);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  const [albumFormData, setAlbumFormData] = useState({
    name: '',
    category: 'Akademik',
    cover: '',
    description: ''
  });

  // Photos Form State
  const [showPhotoForm, setShowPhotoForm] = useState<boolean>(false);
  const [photoFormData, setPhotoFormData] = useState({
    album_id: '',
    title: '',
    caption: '',
    category: 'Akademik',
    event_date: new Date().toISOString().split('T')[0],
    location: 'SMAN 1 Teluk Kuantan',
    teacher: '',
    person_in_charge: '',
    tags: '',
    file_data: '',
    filename: '',
    apply_watermark: true
  });

  // Videos Form State
  const [showVideoForm, setShowVideoForm] = useState<boolean>(false);
  const [videoFormData, setVideoFormData] = useState({
    album_id: '',
    title: '',
    caption: '',
    file_url: '',
    duration: '01:30',
    tags: '',
    event_date: new Date().toISOString().split('T')[0],
    location: 'SMAN 1 Teluk Kuantan'
  });

  // Guest search and filters
  const [guestSearch, setGuestSearch] = useState<string>('');
  
  // Active selected album for QR code viewing
  const [qrCodeAlbum, setQrCodeAlbum] = useState<Album | null>(null);

  // --- DERIVED METRICS FOR GRAPH ---
  const guestChartData = useMemo(() => {
    // Visits grouped by date
    const counts: Record<string, number> = {};
    guests.slice(0, 15).forEach(g => {
      const date = g.created_at.split('T')[0];
      counts[date] = (counts[date] || 0) + 1;
    });
    return counts;
  }, [guests]);

  const categoryChartData = useMemo(() => {
    return stats.category_stats;
  }, [stats]);

  // --- HANDLERS ---
  // Handle album save (add or edit)
  const handleAlbumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumFormData.name.trim()) return;

    if (editingAlbum) {
      const success = await onEditAlbum(editingAlbum.id, albumFormData);
      if (success) {
        setShowAlbumForm(false);
        setEditingAlbum(null);
        setAlbumFormData({ name: '', category: 'Akademik', cover: '', description: '' });
      }
    } else {
      const success = await onAddAlbum(albumFormData);
      if (success) {
        setShowAlbumForm(false);
        setAlbumFormData({ name: '', category: 'Akademik', cover: '', description: '' });
      }
    }
  };

  const handleEditAlbumClick = (album: Album) => {
    setEditingAlbum(album);
    setAlbumFormData({
      name: album.name,
      category: album.category,
      cover: album.cover,
      description: album.description
    });
    setShowAlbumForm(true);
  };

  // Handle image drag and base64 parsing for photo form
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      
      // Perform automated visual client-side watermarking if selected
      if (photoFormData.apply_watermark) {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            
            // Draw a stylish semi-transparent overlay banner watermark at bottom right
            ctx.fillStyle = 'rgba(15, 82, 186, 0.6)'; // Blue 900 tint
            const padding = 20;
            const barHeight = Math.max(img.height * 0.05, 40);
            ctx.fillRect(0, img.height - barHeight, img.width, barHeight);
            
            ctx.font = `bold ${Math.max(img.width * 0.015, 14)}px sans-serif`;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText('SMAN 1 TELUK KUANTAN - DIGITAL ARCHIVE', padding, img.height - barHeight / 2 + 5);
            
            ctx.fillStyle = '#FBBF24'; // Amber 400
            ctx.fillText('DOKUMENTASI RESMI', img.width - Math.max(img.width * 0.15, 150), img.height - barHeight / 2 + 5);

            setPhotoFormData(prev => ({
              ...prev,
              file_data: canvas.toDataURL('image/jpeg', 0.85),
              filename: file.name
            }));
          }
        };
        img.src = base64;
      } else {
        setPhotoFormData(prev => ({
          ...prev,
          file_data: base64,
          filename: file.name
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoFormData.album_id || !photoFormData.title || !photoFormData.file_data) {
      alert('Album, Judul Foto, dan Berkas Foto wajib diisi.');
      return;
    }

    const success = await onAddPhoto(photoFormData);
    if (success) {
      setShowPhotoForm(false);
      setPhotoFormData({
        album_id: '',
        title: '',
        caption: '',
        category: 'Akademik',
        event_date: new Date().toISOString().split('T')[0],
        location: 'SMAN 1 Teluk Kuantan',
        teacher: '',
        person_in_charge: '',
        tags: '',
        file_data: '',
        filename: '',
        apply_watermark: true
      });
    }
  };

  const handleVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFormData.album_id || !videoFormData.title || !videoFormData.file_url) {
      alert('Album, Judul Video, dan Tautan Video wajib diisi.');
      return;
    }

    const success = await onAddVideo(videoFormData);
    if (success) {
      setShowVideoForm(false);
      setVideoFormData({
        album_id: '',
        title: '',
        caption: '',
        file_url: '',
        duration: '01:30',
        tags: '',
        event_date: new Date().toISOString().split('T')[0],
        location: 'SMAN 1 Teluk Kuantan'
      });
    }
  };

  // --- FILTERED GUEST LOGS ---
  const filteredGuests = useMemo(() => {
    return guests.filter(g => {
      if (!guestSearch.trim()) return true;
      const q = guestSearch.toLowerCase();
      return g.name.toLowerCase().includes(q) || 
             g.institution.toLowerCase().includes(q) || 
             g.phone.includes(q) ||
             g.purpose.toLowerCase().includes(q);
    });
  }, [guests, guestSearch]);

  // --- GUEST EXPORT CSV (Excel) ---
  const handleExportGuestsCSV = () => {
    let csv = '\uFEFF'; // BOM for Excel UTF-8 display
    csv += 'No Tamu,Tanggal,Nama Tamu,Instansi,Nomor HP,Tujuan Bertemu,Guru Dituju,Keperluan\n';
    
    guests.forEach(g => {
      const row = [
        g.guest_number,
        g.created_at.split('T')[0],
        g.name.replace(/"/g, '""'),
        g.institution.replace(/"/g, '""'),
        g.phone,
        g.target_person.replace(/"/g, '""'),
        g.target_teacher ? g.target_teacher.replace(/"/g, '""') : '',
        g.purpose.replace(/"/g, '""')
      ];
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'daftar_tamu_sman1_teluk_kuantan.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- DB RESTORE ---
  const handleRestoreUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const success = await onRestoreDb(json);
        if (success) {
          alert('Database berhasil dipulihkan!');
        }
      } catch (err) {
        alert('Gagal memulihkan database. Pastikan berkas JSON valid.');
      }
    };
    reader.readAsText(file);
  };

  const allowedTabs = [
    { id: 'dashboard', label: 'Ringkasan', icon: BarChart2Icon, roles: ['admin', 'guru', 'operator'] },
    { id: 'albums', label: 'Kelola Album', icon: FolderOpen, roles: ['admin', 'guru'] },
    { id: 'photos', label: 'Kelola Foto', icon: ImageIcon, roles: ['admin', 'guru'] },
    { id: 'videos', label: 'Kelola Video', icon: Film, roles: ['admin', 'guru'] },
    { id: 'slideshow', label: 'Monitor Lobby', icon: Tv, roles: ['admin', 'operator'] },
    { id: 'guestbook', label: 'Buku Tamu', icon: BookOpen, roles: ['admin', 'operator'] },
    { id: 'users', label: 'Pengguna', icon: Users, roles: ['admin'] },
    { id: 'settings', label: 'Pengaturan Sekolah', icon: SettingsIcon, roles: ['admin'] },
    { id: 'backup', label: 'Backup & Database', icon: Database, roles: ['admin'] },
  ];

  function BarChart2Icon(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-bar-chart-2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
  }

  const roleLabel = user.role === 'admin' ? 'Administrator' : user.role === 'guru' ? 'Guru' : 'Operator';

  return (
    <div className="flex flex-col lg:flex-row h-auto min-h-[calc(100vh-80px)] animate-fade-in no-print">
      
      {/* 1. Sidebar Nav */}
      <div className="w-full lg:w-64 border-r border-gray-200 dark:border-gray-800 shrink-0">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-900 dark:text-blue-300">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {user.name}
            </p>
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block">
              {roleLabel}
            </span>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {allowedTabs.filter(tab => tab.roles.includes(user.role)).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-900 text-white shadow-md shadow-blue-900/10 dark:bg-blue-600'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-850 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* 2. Main Content Board */}
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto space-y-8 bg-gray-50 dark:bg-gray-950/20">

        {/* =======================================
            TAB: DASHBOARD
            ======================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6" id="tab-dashboard">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400 flex items-center gap-2">
                <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
                Ringkasan Sistem
              </h2>
              <p className="text-xs text-slate-500 mt-1">Status database dokumentasi, aktivitas, dan riwayat mutakhir sekolah Anda.</p>
            </div>

            {/* Stats list */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-white dark:bg-gray-900 border-l-4 border-blue-900 p-5 rounded-xl shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Foto Terunggah</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-900 dark:text-blue-400 mt-1 block font-mono">{stats.total_photos}</span>
              </div>
              <div className="bg-white dark:bg-gray-900 border-l-4 border-amber-500 p-5 rounded-xl shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Video Arsip</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-900 dark:text-blue-400 mt-1 block font-mono">{stats.total_videos}</span>
              </div>
              <div className="bg-white dark:bg-gray-900 border-l-4 border-blue-900 p-5 rounded-xl shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Total Album</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-900 dark:text-blue-400 mt-1 block font-mono">{stats.total_albums}</span>
              </div>
              <div className="bg-white dark:bg-gray-900 border-l-4 border-amber-500 p-5 rounded-xl shadow-xs">
                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Tamu Terdaftar</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-900 dark:text-blue-400 mt-1 block font-mono">{stats.total_visitors}</span>
              </div>
            </div>

            {/* Interactive SVG Graphs section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ActivityChart data={guestChartData} title="Statistik Kunjungan Buku Tamu (Terbaru)" type="line" />
              <ActivityChart data={categoryChartData} title="Statistik Dokumentasi Per Kategori" type="bar" />
            </div>

            {/* Recent activity Logs */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm space-y-4">
              <h3 className="font-display font-bold text-sm text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center">
                <FileText className="w-4 h-4 mr-2 text-blue-900 dark:text-blue-400" />
                <span>Log Aktivitas Operator & Guru (Terbaru)</span>
              </h3>
              
              <div className="divide-y divide-gray-100 dark:divide-gray-850 overflow-y-auto max-h-[250px] pr-2 space-y-2.5">
                {stats.recent_logs.map((log) => {
                  const dObj = new Date(log.created_at);
                  return (
                    <div key={log.id} className="pt-2.5 pb-2 flex items-start justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-gray-800 dark:text-white">
                          {log.username} <span className="text-[10px] text-gray-400">({log.role})</span>
                        </span>
                        <p className="text-gray-500 font-medium">
                          {log.action}: <strong className="text-gray-700 dark:text-gray-300 font-semibold">"{log.details}"</strong>
                        </p>
                      </div>
                      <span className="text-[10px] text-gray-400 shrink-0">
                        {dObj.toLocaleTimeString()} - {dObj.toLocaleDateString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* =======================================
            TAB: MANAGE ALBUMS
            ======================================= */}
        {activeTab === 'albums' && (
          <div className="space-y-6" id="tab-albums">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Kelola Album Dokumentasi</h2>
                <p className="text-xs text-gray-500 mt-1">Buat, ubah metadata, serta dapatkan QR Code album khusus untuk cetak.</p>
              </div>
              <button
                onClick={() => {
                  setEditingAlbum(null);
                  setAlbumFormData({ name: '', category: 'Akademik', cover: '', description: '' });
                  setShowAlbumForm(true);
                }}
                className="flex items-center space-x-1.5 py-2.5 px-4 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs"
                id="create-album-form-trigger"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Album Baru</span>
              </button>
            </div>

            {/* Album CRUD Form Overlay Modal */}
            {showAlbumForm && (
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-md space-y-4">
                <h3 className="font-display font-bold text-base text-gray-800 dark:text-white">
                  {editingAlbum ? 'Edit Album' : 'Buat Album Baru'}
                </h3>
                
                <form onSubmit={handleAlbumSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Nama Album *</label>
                      <input
                        type="text"
                        required
                        value={albumFormData.name}
                        onChange={(e) => setAlbumFormData({ ...albumFormData, name: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: HUT SMAN 1 Teluk Kuantan Ke-69"
                        id="album-input-name"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Kategori *</label>
                      <select
                        value={albumFormData.category}
                        onChange={(e) => setAlbumFormData({ ...albumFormData, category: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        id="album-input-category"
                      >
                        <option value="Akademik">Akademik</option>
                        <option value="OSIS">OSIS</option>
                        <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                        <option value="P5">P5</option>
                        <option value="Prestasi">Prestasi</option>
                        <option value="Upacara">Upacara</option>
                        <option value="Kunjungan">Kunjungan</option>
                        <option value="OSN">OSN</option>
                        <option value="Guru">Guru</option>
                        <option value="Lomba">Lomba</option>
                        <option value="Kegiatan lainnya">Kegiatan lainnya</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Tautan Gambar Sampul (Opsional)</label>
                    <input
                      type="url"
                      value={albumFormData.cover}
                      onChange={(e) => setAlbumFormData({ ...albumFormData, cover: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                      placeholder="https://images.unsplash.com/photo-..."
                      id="album-input-cover"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Keterangan / Deskripsi Album</label>
                    <textarea
                      rows={2}
                      value={albumFormData.description}
                      onChange={(e) => setAlbumFormData({ ...albumFormData, description: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white resize-none"
                      placeholder="Tambahkan penjelasan singkat isi album..."
                      id="album-input-desc"
                    />
                  </div>

                  <div className="flex justify-end space-x-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAlbumForm(false);
                        setEditingAlbum(null);
                      }}
                      className="py-2 px-4 rounded-lg bg-gray-200 text-gray-700 font-semibold text-xs"
                      id="album-cancel-btn"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="py-2 px-4 rounded-lg bg-blue-900 text-white font-bold text-xs"
                      id="album-save-btn"
                    >
                      Simpan Album
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List of current Albums */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {albums.map((album) => (
                <div key={album.id} className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-150 dark:border-gray-850 p-4 space-y-4">
                  <div className="aspect-video bg-gray-100 dark:bg-gray-950 rounded-xl overflow-hidden">
                    <img src={album.cover} alt={album.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>

                  <div className="space-y-1.5">
                    <span className="px-2 py-0.5 text-[9px] font-bold bg-blue-100 text-blue-900 rounded uppercase tracking-wider">{album.category}</span>
                    <h4 className="font-display font-extrabold text-sm text-gray-850 dark:text-white line-clamp-1">{album.name}</h4>
                    <p className="text-xs text-gray-400 line-clamp-2">"{album.description}"</p>
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-gray-850 flex items-center justify-between">
                    <button
                      onClick={() => setQrCodeAlbum(album)}
                      className="p-2 text-xs bg-gray-50 dark:bg-gray-950 hover:bg-gray-100 rounded-lg text-gray-600 dark:text-gray-400 font-bold flex items-center space-x-1 border border-gray-150 dark:border-gray-800"
                      id={`qr-btn-${album.id}`}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QR Album</span>
                    </button>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => handleEditAlbumClick(album)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-lg"
                        id={`edit-album-${album.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Menghapus album ini juga akan menghapus seluruh foto/video di dalamnya. Lanjutkan?')) {
                            onDeleteAlbum(album.id);
                          }
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg"
                        id={`delete-album-${album.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* QR Code Modal for specific Album */}
            {qrCodeAlbum && (
              <div className="fixed inset-0 z-55 bg-black/60 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
                  <h3 className="font-display font-black text-gray-900 dark:text-white">QR Code Album</h3>
                  <p className="text-xs text-gray-500">Scan QR Code ini untuk membuka album "{qrCodeAlbum.name}" secara instan.</p>
                  
                  {/* Mock geometric SVG QR */}
                  <div className="bg-white p-4 rounded-2xl shadow-inner inline-block border">
                    <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="100" height="100" fill="white" />
                      <rect x="8" y="8" width="22" height="22" fill="%230F52BA" />
                      <rect x="13" y="13" width="12" height="12" fill="white" />
                      <rect x="16" y="16" width="6" height="6" fill="%230F52BA" />
                      <rect x="70" y="8" width="22" height="22" fill="%230F52BA" />
                      <rect x="75" y="13" width="12" height="12" fill="white" />
                      <rect x="78" y="16" width="6" height="6" fill="%230F52BA" />
                      <rect x="8" y="70" width="22" height="22" fill="%230F52BA" />
                      <rect x="13" y="75" width="12" height="12" fill="white" />
                      <rect x="16" y="78" width="6" height="6" fill="%230F52BA" />
                      <rect x="36" y="10" width="6" height="6" fill="%230F52BA" />
                      <rect x="44" y="18" width="10" height="4" fill="%230F52BA" />
                      <rect x="56" y="12" width="6" height="8" fill="%23D4AF37" />
                      <rect x="38" y="30" width="16" height="6" fill="%230F52BA" />
                      <rect x="12" y="38" width="8" height="8" fill="%23D4AF37" />
                      <rect x="22" y="44" width="6" height="12" fill="%230F52BA" />
                      <rect x="34" y="48" width="18" height="6" fill="%230F52BA" />
                      <rect x="62" y="38" width="12" height="16" fill="%230F52BA" />
                      <rect x="78" y="36" width="10" height="10" fill="%23D4AF37" />
                    </svg>
                  </div>

                  <div className="flex space-x-2.5">
                    <button
                      onClick={() => setQrCodeAlbum(null)}
                      className="flex-1 py-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-white font-semibold text-xs"
                      id="close-qr-album-modal"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* =======================================
            TAB: MANAGE PHOTOS
            ======================================= */}
        {activeTab === 'photos' && (
          <div className="space-y-6" id="tab-photos">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Kelola Foto Dokumentasi</h2>
                <p className="text-xs text-gray-500 mt-1">Unggah dokumentasi foto kegiatan sekolah lengkap dengan watermark otomatis.</p>
              </div>
              <button
                onClick={() => setShowPhotoForm(true)}
                className="flex items-center space-x-1.5 py-2.5 px-4 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs"
                id="photo-form-trigger"
              >
                <Plus className="w-4 h-4" />
                <span>Unggah Foto Baru</span>
              </button>
            </div>

            {/* Photo upload form */}
            {showPhotoForm && (
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-md space-y-4">
                <h3 className="font-display font-bold text-base text-gray-800 dark:text-white">Formulir Unggah Dokumentasi Foto</h3>
                
                <form onSubmit={handlePhotoSubmit} className="space-y-4">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Pilih Album Kegiatan *</label>
                      <select
                        required
                        value={photoFormData.album_id}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, album_id: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900"
                        id="photo-input-album"
                      >
                        <option value="">-- Pilih Album --</option>
                        {albums.map(a => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Judul Kegiatan *</label>
                      <input
                        type="text"
                        required
                        value={photoFormData.title}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, title: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900"
                        placeholder="Contoh: Upacara Hari Guru 2026"
                        id="photo-input-title"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Tanggal Kegiatan *</label>
                      <input
                        type="date"
                        required
                        value={photoFormData.event_date}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, event_date: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        id="photo-input-date"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Lokasi Kegiatan *</label>
                      <input
                        type="text"
                        required
                        value={photoFormData.location}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, location: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: Lapangan Sekolah"
                        id="photo-input-location"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Kategori</label>
                      <select
                        value={photoFormData.category}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, category: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        id="photo-input-category"
                      >
                        <option value="Akademik">Akademik</option>
                        <option value="OSIS">OSIS</option>
                        <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                        <option value="P5">P5</option>
                        <option value="Prestasi">Prestasi</option>
                        <option value="Upacara">Upacara</option>
                        <option value="Kunjungan">Kunjungan</option>
                        <option value="OSN">OSN</option>
                        <option value="Guru">Guru</option>
                        <option value="Lomba">Lomba</option>
                        <option value="Kegiatan lainnya">Kegiatan lainnya</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Guru Pembimbing</label>
                      <input
                        type="text"
                        value={photoFormData.teacher}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, teacher: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: Pak Rahmat Apriono"
                        id="photo-input-teacher"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Penanggung Jawab</label>
                      <input
                        type="text"
                        value={photoFormData.person_in_charge}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, person_in_charge: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: Budi Hartono (OSIS)"
                        id="photo-input-pic"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Tagging (Pisahkan dengan Koma)</label>
                    <input
                      type="text"
                      value={photoFormData.tags}
                      onChange={(e) => setPhotoFormData({ ...photoFormData, tags: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                      placeholder="Contoh: OSN, Lomba, Informatika"
                      id="photo-input-tags"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Caption Kegiatan (Wajib Diisi) *</label>
                    <textarea
                      rows={3}
                      required
                      value={photoFormData.caption}
                      onChange={(e) => setPhotoFormData({ ...photoFormData, caption: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white resize-none"
                      placeholder='Contoh: "Peserta didik SMAN 1 Teluk Kuantan mengikuti kegiatan OSN Informatika tingkat Kabupaten dengan penuh semangat."'
                      id="photo-input-caption"
                    />
                  </div>

                  {/* Drag-and-drop Image Upload input & watermark config */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Unggah Berkas Foto (JPG/PNG/WEBP) *</label>
                      <input
                        type="file"
                        accept="image/*"
                        required
                        onChange={handlePhotoFileChange}
                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-900 hover:file:bg-blue-100"
                        id="photo-input-file"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={photoFormData.apply_watermark}
                        onChange={(e) => setPhotoFormData({ ...photoFormData, apply_watermark: e.target.checked })}
                        className="w-4 h-4 text-blue-950 focus:ring-blue-900 border-gray-300 rounded"
                        id="photo-apply-watermark"
                      />
                      <label className="text-xs text-gray-700 dark:text-gray-300 font-semibold uppercase tracking-wide">Terapkan Watermark Sekolah Otomatis</label>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowPhotoForm(false)}
                      className="py-2 px-4 rounded-lg bg-gray-200 text-gray-700 font-semibold text-xs"
                      id="photo-cancel-btn"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="py-2 px-4 rounded-lg bg-blue-900 text-white font-bold text-xs"
                      id="photo-save-btn"
                    >
                      Unggah & Publikasi
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List of current Photos with direct deletion */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 rounded-2xl p-5 shadow-sm">
              <h3 className="font-display font-extrabold text-sm text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">Berkas Dokumentasi Foto Aktif</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-2">Pratinjau</th>
                      <th className="py-3 px-2">Judul & Caption</th>
                      <th className="py-3 px-2">Tanggal & Lokasi</th>
                      <th className="py-3 px-2">Kategori</th>
                      <th className="py-3 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                    {photos.map((photo) => (
                      <tr key={photo.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/30">
                        <td className="py-3 px-2 shrink-0">
                          <img src={photo.filename} alt={photo.title} className="w-12 h-12 object-cover rounded-md" referrerPolicy="no-referrer" />
                        </td>
                        <td className="py-3 px-2 max-w-xs sm:max-w-md">
                          <span className="font-bold text-gray-900 dark:text-white block truncate">{photo.title}</span>
                          <span className="text-gray-500 line-clamp-1 block mt-0.5 font-medium">"{photo.caption}"</span>
                        </td>
                        <td className="py-3 px-2">
                          <span className="block font-medium text-gray-700 dark:text-gray-300">{photo.event_date}</span>
                          <span className="block text-gray-400 mt-0.5 truncate max-w-[150px]">{photo.location}</span>
                        </td>
                        <td className="py-3 px-2">
                          <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded font-bold uppercase text-[9px] text-gray-600 dark:text-gray-400">{photo.category}</span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus foto dokumentasi ini?')) {
                                onDeletePhoto(photo.id);
                              }
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 inline-flex items-center"
                            id={`del-photo-${photo.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* =======================================
            TAB: MANAGE VIDEOS
            ======================================= */}
        {activeTab === 'videos' && (
          <div className="space-y-6" id="tab-videos">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Kelola Video Kegiatan</h2>
                <p className="text-xs text-gray-500 mt-1">Kelola arsip, deskripsi, durasi, dan sebar tautan video sinematik sekolah.</p>
              </div>
              <button
                onClick={() => setShowVideoForm(true)}
                className="flex items-center space-x-1.5 py-2.5 px-4 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs"
                id="video-form-trigger"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Video</span>
              </button>
            </div>

            {/* Video add form */}
            {showVideoForm && (
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-md space-y-4">
                <h3 className="font-display font-bold text-base text-gray-800 dark:text-white">Formulir Tambah Tautan Video</h3>
                
                <form onSubmit={handleVideoSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Pilih Album *</label>
                      <select
                        required
                        value={videoFormData.album_id}
                        onChange={(e) => setVideoFormData({ ...videoFormData, album_id: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        id="video-input-album"
                      >
                        <option value="">-- Pilih Album --</option>
                        {albums.map(a => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Judul Video *</label>
                      <input
                        type="text"
                        required
                        value={videoFormData.title}
                        onChange={(e) => setVideoFormData({ ...videoFormData, title: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: Video Teaser HUT Sekolah"
                        id="video-input-title"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Tautan File Video (.MP4) *</label>
                      <input
                        type="url"
                        required
                        value={videoFormData.file_url}
                        onChange={(e) => setVideoFormData({ ...videoFormData, file_url: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="https://example.com/video.mp4"
                        id="video-input-url"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Estimasi Durasi (Menit:Detik)</label>
                      <input
                        type="text"
                        value={videoFormData.duration}
                        onChange={(e) => setVideoFormData({ ...videoFormData, duration: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: 01:30"
                        id="video-input-duration"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Tanggal Kegiatan</label>
                      <input
                        type="date"
                        value={videoFormData.event_date}
                        onChange={(e) => setVideoFormData({ ...videoFormData, event_date: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        id="video-input-date"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Lokasi Kegiatan</label>
                      <input
                        type="text"
                        value={videoFormData.location}
                        onChange={(e) => setVideoFormData({ ...videoFormData, location: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                        placeholder="Contoh: SMAN 1 Teluk Kuantan"
                        id="video-input-location"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Tags (Pisahkan dengan Koma)</label>
                    <input
                      type="text"
                      value={videoFormData.tags}
                      onChange={(e) => setVideoFormData({ ...videoFormData, tags: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                      placeholder="Contoh: Sinematik, Peringatan, Hari Guru"
                      id="video-input-tags"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Caption Kegiatan *</label>
                    <textarea
                      rows={2}
                      required
                      value={videoFormData.caption}
                      onChange={(e) => setVideoFormData({ ...videoFormData, caption: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white resize-none"
                      placeholder="Masukkan caption video singkat..."
                      id="video-input-caption"
                    />
                  </div>

                  <div className="flex justify-end space-x-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowVideoForm(false)}
                      className="py-2 px-4 rounded-lg bg-gray-200 text-gray-700 font-semibold text-xs"
                      id="video-cancel-btn"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="py-2 px-4 rounded-lg bg-blue-900 text-white font-bold text-xs"
                      id="video-save-btn"
                    >
                      Tambahkan Video
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List of current videos with deletion */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 rounded-2xl p-5 shadow-sm">
              <h3 className="font-display font-extrabold text-sm text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4">Berkas Dokumentasi Video Aktif</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-2">Judul & Caption</th>
                      <th className="py-3 px-2">Berkas URL</th>
                      <th className="py-3 px-2">Durasi</th>
                      <th className="py-3 px-2">Tanggal</th>
                      <th className="py-3 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                    {videos.map((video) => (
                      <tr key={video.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/30">
                        <td className="py-3 px-2 max-w-xs">
                          <span className="font-bold text-gray-900 dark:text-white block truncate">{video.title}</span>
                          <span className="text-gray-500 line-clamp-1 block mt-0.5 font-medium">"{video.caption}"</span>
                        </td>
                        <td className="py-3 px-2 max-w-xs truncate">
                          <a href={video.filename} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-mono text-[10px]">{video.filename}</a>
                        </td>
                        <td className="py-3 px-2">
                          <span className="font-semibold text-gray-800 dark:text-gray-250 font-mono">{video.duration}</span>
                        </td>
                        <td className="py-3 px-2">
                          <span className="text-gray-600 dark:text-gray-450">{video.event_date}</span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus video ini?')) {
                                onDeleteVideo(video.id);
                              }
                            }}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 inline-flex items-center"
                            id={`del-video-${video.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* =======================================
            TAB: SLIDESHOW TV LOBBY SETTINGS
            ======================================= */}
        {activeTab === 'slideshow' && (
          <div className="space-y-6" id="tab-slideshow">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Pengaturan Monitor TV Lobby</h2>
              <p className="text-xs text-gray-500 mt-1">Sesuaikan running text pengumuman bawah, kecepatan pergantian, serta pilih album yang ingin diputar.</p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Speed delay input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Interval Transisi Slide (Detik)</label>
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={slideshowSettings.transition_speed}
                    onChange={(e) => onUpdateSlideshowSettings({ transition_speed: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                    id="ss-input-speed"
                  />
                </div>

                {/* Tag info header subtitle */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Sub-header Label Informasional (Kiri Atas)</label>
                  <input
                    type="text"
                    value={slideshowSettings.info_text}
                    onChange={(e) => onUpdateSlideshowSettings({ info_text: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                    id="ss-input-info"
                  />
                </div>

              </div>

              {/* Running Text pengumuman */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Running Text Pengumuman Sekolah (Scrolling Marquee)</label>
                <textarea
                  rows={2}
                  value={slideshowSettings.running_text}
                  onChange={(e) => onUpdateSlideshowSettings({ running_text: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white resize-none"
                  id="ss-input-marquee"
                />
              </div>

              {/* Checkboxes selection of active albums */}
              <div className="space-y-3 pt-3 border-t border-gray-100 dark:border-gray-850">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Pilih Album Yang Diputar di TV Monitor</label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {albums.map((album) => {
                    const isChecked = slideshowSettings.selected_albums.includes(album.id);
                    return (
                      <div 
                        key={album.id} 
                        onClick={() => {
                          const updated = isChecked 
                            ? slideshowSettings.selected_albums.filter(id => id !== album.id)
                            : [...slideshowSettings.selected_albums, album.id];
                          onUpdateSlideshowSettings({ selected_albums: updated });
                        }}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer flex items-center justify-between transition-all ${
                          isChecked 
                            ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-900 dark:border-blue-500' 
                            : 'bg-white dark:bg-gray-900 border-gray-150 dark:border-gray-850 hover:bg-gray-50'
                        }`}
                        id={`ss-album-card-${album.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <img src={album.cover} alt="" className="w-10 h-10 object-cover rounded-lg" referrerPolicy="no-referrer" />
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-gray-800 dark:text-white truncate">{album.name}</h4>
                            <span className="text-[10px] text-gray-400 block mt-0.5 font-medium">{album.category}</span>
                          </div>
                        </div>

                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs border ${
                          isChecked ? 'bg-blue-900 dark:bg-blue-600 border-transparent text-white' : 'border-gray-300'
                        }`}>
                          {isChecked && '✓'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* =======================================
            TAB: GUESTBOOK LOGS
            ======================================= */}
        {activeTab === 'guestbook' && (
          <div className="space-y-6" id="tab-guestbook">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Manajemen Buku Tamu</h2>
                <p className="text-xs text-gray-500 mt-1">Tinjau seluruh riwayat kunjungan, cari tamu, cetak PDF, atau unduh laporan Excel.</p>
              </div>
              
              {/* Action buttons Excel & PDF */}
              <div className="flex space-x-2.5">
                <button
                  onClick={handleExportGuestsCSV}
                  className="flex items-center space-x-1.5 py-2.5 px-3.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-xs"
                  id="guestbook-export-csv"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekspor Excel</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 py-2.5 px-3.5 bg-gray-800 hover:bg-black text-white font-bold text-xs rounded-xl shadow-xs"
                  id="guestbook-print-pdf"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Laporan</span>
                </button>
              </div>
            </div>

            {/* Guest search inputs */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-4 rounded-2xl shadow-xs">
              <input
                type="text"
                placeholder="Cari tamu berdasarkan Nama, Instansi, Nomor HP, atau Keperluan..."
                value={guestSearch}
                onChange={(e) => setGuestSearch(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm"
                id="guest-search-input-admin"
              />
            </div>

            {/* Guest list responsive table */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-950 border-b border-gray-150 dark:border-gray-850 text-gray-400 font-bold uppercase text-[9px] tracking-widest">
                      <th className="py-3.5 px-4">No Kunjungan</th>
                      <th className="py-3.5 px-4">Nama Tamu</th>
                      <th className="py-3.5 px-4">Foto Selfie</th>
                      <th className="py-3.5 px-4">Hubungan / Instansi</th>
                      <th className="py-3.5 px-4">No HP</th>
                      <th className="py-3.5 px-4">Keperluan</th>
                      <th className="py-3.5 px-4">Tanda Tangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
                    {filteredGuests.map((guest) => (
                      <tr key={guest.id} className="hover:bg-gray-50/40 dark:hover:bg-gray-850/20">
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-500">{guest.guest_number}</td>
                        <td className="py-3.5 px-4 font-bold text-gray-800 dark:text-white">{guest.name}</td>
                        <td className="py-3.5 px-4">
                          {guest.photo_url ? (
                            <img src={guest.photo_url} alt="" className="w-10 h-10 object-cover rounded-lg border" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-gray-400 italic">No Photo</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300 font-semibold">{guest.institution}</td>
                        <td className="py-3.5 px-4 font-mono">{guest.phone}</td>
                        <td className="py-3.5 px-4 max-w-xs truncate">
                          <span className="block text-gray-700 dark:text-gray-300 font-medium">"{guest.purpose}"</span>
                          <span className="block text-[10px] text-gray-400 mt-0.5">Tujuan: {guest.target_person}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          {guest.signature_url ? (
                            <img src={guest.signature_url} alt="" className="h-8 max-w-[80px] object-contain border bg-white rounded p-0.5" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="text-gray-400 italic">No Sig</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* =======================================
            TAB: MANAGE USERS (seeded accounts)
            ======================================= */}
        {activeTab === 'users' && (
          <div className="space-y-6" id="tab-users">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Pengguna & Akses Sistem</h2>
              <p className="text-xs text-gray-500 mt-1">Daftar akun pendidik dan operator yang memiliki otorisasi penuh di server.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center text-red-600 mx-auto">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-display font-black text-gray-900 dark:text-white">admin</h4>
                  <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block mt-1">Administrator Utama</span>
                </div>
                <p className="text-xs text-gray-400 font-medium">Akses modifikasi mutlak: crud album, upload foto/video, kelola buku tamu, konfigurasi instansi, backup database, dan schema SQL.</p>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 mx-auto">
                  <UserIcon className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-display font-black text-gray-900 dark:text-white">guru</h4>
                  <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block mt-1">Tenaga Pendidik / Guru</span>
                </div>
                <p className="text-xs text-gray-400 font-medium">Akses publikasi konten: membuat dan mengedit album dokumentasi kegiatan, serta mengunggah data dokumentasi foto & video harian.</p>
              </div>

              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 mx-auto">
                  <UserIcon className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-display font-black text-gray-900 dark:text-white">operator</h4>
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block mt-1">Operator Lobby Utama</span>
                </div>
                <p className="text-xs text-gray-400 font-medium">Akses pelayanan lobby: mengontrol monitor running text TV slideshow, meninjau riwayat kunjungan tamu, dan ekspor excel buku tamu.</p>
              </div>
            </div>
          </div>
        )}

        {/* =======================================
            TAB: SCHOOL SETTINGS
            ======================================= */}
        {activeTab === 'settings' && (
          <div className="space-y-6" id="tab-settings">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Pengaturan Utama Instansi</h2>
              <p className="text-xs text-gray-500 mt-1">Modifikasi nama sekolah, alamat fisik, deskripsi, serta ganti logo resmi SMAN 1 Teluk Kuantan.</p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm">
              <form onSubmit={(e) => { e.preventDefault(); alert('Pengaturan sekolah disimpan!'); }} className="space-y-5">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Nama Resmi Sekolah *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.school_name}
                      onChange={(e) => onUpdateSchoolSettings({ school_name: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white font-semibold"
                      id="sch-input-name"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Logo Sekolah (SVG Base64 / URL) *</label>
                    <input
                      type="text"
                      required
                      value={schoolSettings.logo}
                      onChange={(e) => onUpdateSchoolSettings({ logo: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white font-mono"
                      id="sch-input-logo"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Alamat Fisik Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={schoolSettings.school_address}
                    onChange={(e) => onUpdateSchoolSettings({ school_address: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                    id="sch-input-address"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block font-medium">Deskripsi / Tentang Sekolah (Visi Misi Singkat) *</label>
                  <textarea
                    rows={4}
                    required
                    value={schoolSettings.about_us}
                    onChange={(e) => onUpdateSchoolSettings({ about_us: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white resize-none leading-relaxed"
                    id="sch-input-about"
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-gray-850">
                  <div className="flex items-center space-x-1 text-xs text-emerald-600 font-bold">
                    <CheckCircle className="w-4 h-4" />
                    <span>Perubahan tersinkronisasi otomatis dengan server</span>
                  </div>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* =======================================
            TAB: BACKUP & DATABASE
            ======================================= */}
        {activeTab === 'backup' && (
          <div className="space-y-6" id="tab-backup">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400">Database & Backup Sekolah</h2>
              <p className="text-xs text-gray-500 mt-1">Unduh backup file JSON, pulihkan data lama, serta unduh MySQL SQL Script untuk hosting sekolah.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* 1. JSON Backup block */}
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm space-y-4">
                <h3 className="font-display font-bold text-sm text-gray-850 dark:text-white uppercase tracking-wider flex items-center">
                  <Database className="w-4 h-4 mr-2 text-blue-900" />
                  <span>Cadangkan / Backup Sistem</span>
                </h3>
                <p className="text-xs text-gray-400 font-medium">Unduh seluruh file database SMAN 1 Teluk Kuantan Digital Documentation Center dalam format JSON untuk penyimpanan lokal.</p>
                
                <div className="pt-3">
                  <a
                    href="/api/database/backup"
                    download="sman1_tk_digital_doc_backup.json"
                    className="inline-flex items-center space-x-2 py-3 px-5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs shadow-md"
                    id="download-backup-btn"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Database (.JSON)</span>
                  </a>
                </div>
              </div>

              {/* 2. Restore DB block */}
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm space-y-4">
                <h3 className="font-display font-bold text-sm text-gray-850 dark:text-white uppercase tracking-wider flex items-center">
                  <Upload className="w-4 h-4 mr-2 text-emerald-600" />
                  <span>Pulihkan / Restore Sistem</span>
                </h3>
                <p className="text-xs text-gray-400 font-medium">Unggah cadangan database (.JSON) sebelumnya untuk memulihkan seluruh data album, dokumentasi, log, dan buku tamu.</p>
                
                <div className="pt-3">
                  <label className="inline-flex items-center space-x-2 py-3 px-5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-750 font-bold text-xs border border-gray-200 cursor-pointer shadow-xs">
                    <Upload className="w-4 h-4" />
                    <span>Upload & Restore Database (.JSON)</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleRestoreUpload}
                      className="hidden"
                      id="upload-restore-db"
                    />
                  </label>
                </div>
              </div>

              {/* 3. SQL Export block */}
              <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 p-6 rounded-3xl shadow-sm col-span-1 md:col-span-2 space-y-4">
                <h3 className="font-display font-bold text-sm text-gray-850 dark:text-white uppercase tracking-wider flex items-center">
                  <FileCheck className="w-4 h-4 mr-2 text-amber-500" />
                  <span>Skema Database MySQL (Sekolah Hosting Ready)</span>
                </h3>
                <p className="text-xs text-gray-450 font-medium leading-relaxed">
                  Aplikasi ini dirancang menggunakan standar backend Express + MySQL. Kami menyediakan script inisialisasi skema SQL lengkap (`schema.sql`) yang terintegrasi dengan Full-Text Search index, tabel `photos`, `videos`, `albums`, `guestbook`, `activity_logs`, dan akun pengguna default. <br />
                  Gunakan berkas SQL ini saat ingin melakukan migrasi aplikasi dari localhost ke hosting sekolah resmi (cPanel, Cloud Run, VPS).
                </p>

                <div className="pt-3">
                  <a
                    href="/api/database/mysql-schema"
                    download="sman1_tk_mysql_schema.sql"
                    className="inline-flex items-center space-x-2 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-500/10"
                    id="download-mysql-schema-btn"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Script Skema MySQL (.SQL)</span>
                  </a>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
}
