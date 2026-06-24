import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  X, 
  HelpCircle, 
  Printer, 
  CheckCircle,
  Clock,
  Calendar,
  AlertCircle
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
  User 
} from './types';

// Views
import Navbar from './components/Navbar';
import HomeView from './views/HomeView';
import GalleryView from './views/GalleryView';
import VideoView from './views/VideoView';
import TvLobbyView from './views/TvLobbyView';
import GuestbookView from './views/GuestbookView';
import AboutView from './views/AboutView';
import AdminDashboardView from './views/AdminDashboardView';
import Lightbox from './components/Lightbox';

export default function App() {
  
  // --- CLIENT ROUTING & NAVIGATION STATES ---
  const [currentView, setCurrentView] = useState<string>('home');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);

  // Modal Dialog Controls
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  // Active Lightbox Media Control
  const [selectedLightboxPhoto, setSelectedLightboxPhoto] = useState<Photo | null>(null);

  // --- DATABASE SOURCE OF TRUTH ENTITIES ---
  const [albums, setAlbums] = useState<Album[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [guests, setGuests] = useState<Guestbook[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  
  const [slideshowSettings, setSlideshowSettings] = useState<SlideshowSettings>({
    selected_albums: [],
    running_text: 'Selamat Datang di SMAN 1 Teluk Kuantan Digital Documentation Center.',
    info_text: 'Sekolah Rujukan Nasional',
    transition_speed: 10
  });

  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>({
    school_name: 'SMAN 1 TELUK KUANTAN',
    school_address: 'Jl. Jenderal Sudirman No.1, Teluk Kuantan, Riau',
    about_us: 'SMAN 1 Teluk Kuantan didirikan pada tahun 1957...',
    logo: ''
  });

  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    total_photos: 0,
    total_videos: 0,
    total_albums: 0,
    total_visitors: 0,
    recent_photos: [],
    recent_videos: [],
    recent_logs: [],
    category_stats: {}
  });

  // --- DARK MODE THEME SYNC ---
  useEffect(() => {
    // Check local storage setting or preferences
    const isDark = localStorage.getItem('theme') === 'dark';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleSetDarkMode = (val: boolean) => {
    setDarkMode(val);
    if (val) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // --- DATA SYNCHRONIZATION FROM SERVER ---
  const refreshAllData = async () => {
    try {
      const [
        resAlbums, resPhotos, resVideos, resGuests, 
        resSlideshow, resSchool, resLogs, resStats
      ] = await Promise.all([
        fetch('/api/albums').then(r => r.json()),
        fetch('/api/photos').then(r => r.json()),
        fetch('/api/videos').then(r => r.json()),
        fetch('/api/guestbook').then(r => r.json()),
        fetch('/api/slideshow/settings').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/logs').then(r => r.json()),
        fetch('/api/stats').then(r => r.json())
      ]);

      setAlbums(resAlbums);
      setPhotos(resPhotos);
      setVideos(resVideos);
      setGuests(resGuests);
      setSlideshowSettings(resSlideshow);
      setSchoolSettings(resSchool);
      setLogs(resLogs);
      setDashboardStats(resStats);
    } catch (err) {
      console.error('Gagal mengambil data dari API backend:', err);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, [currentView]);

  // Handle active slide step in lightbox (prev/next controls)
  const handleLightboxPrev = () => {
    if (!selectedLightboxPhoto) return;
    const idx = photos.findIndex(p => p.id === selectedLightboxPhoto.id);
    if (idx > 0) {
      setSelectedLightboxPhoto(photos[idx - 1]);
    } else {
      setSelectedLightboxPhoto(photos[photos.length - 1]); // loop to end
    }
  };

  const handleLightboxNext = () => {
    if (!selectedLightboxPhoto) return;
    const idx = photos.findIndex(p => p.id === selectedLightboxPhoto.id);
    if (idx < photos.length - 1) {
      setSelectedLightboxPhoto(photos[idx + 1]);
    } else {
      setSelectedLightboxPhoto(photos[0]); // loop to start
    }
  };

  // --- AUTH OPERATIONS ---
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });
      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        setShowLoginModal(false);
        setLoginUsername('');
        setLoginPassword('');
        // Route immediately to admin dashboard panel on successful login
        setCurrentView('admin');
      } else {
        setLoginError(data.message || 'Username atau password salah!');
      }
    } catch (err) {
      setLoginError('Koneksi server gagal. Coba lagi nanti.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('home');
  };

  // --- DATABASE & ACTIONS HANDLERS ---
  const handleAddAlbum = async (albumData: any) => {
    try {
      const response = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...albumData, 
          username: user?.username, 
          role: user?.role 
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleEditAlbum = async (id: string, albumData: any) => {
    try {
      const response = await fetch(`/api/albums/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...albumData, 
          username: user?.username, 
          role: user?.role 
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleDeleteAlbum = async (id: string) => {
    try {
      const response = await fetch(`/api/albums/${id}?username=${user?.username}&role=${user?.role}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleAddPhoto = async (photoData: any) => {
    try {
      const response = await fetch('/api/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...photoData,
          username: user?.username,
          role: user?.role
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleDeletePhoto = async (id: string) => {
    try {
      const response = await fetch(`/api/photos/${id}?username=${user?.username}&role=${user?.role}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleAddVideo = async (videoData: any) => {
    try {
      const response = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...videoData,
          username: user?.username,
          role: user?.role
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleDeleteVideo = async (id: string) => {
    try {
      const response = await fetch(`/api/videos/${id}?username=${user?.username}&role=${user?.role}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleAddGuest = async (guestData: any) => {
    try {
      const response = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guestData)
      });
      if (response.ok) {
        const newGuest = await response.json();
        await refreshAllData();
        return newGuest;
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  };

  const handleUpdateSlideshowSettings = async (ssData: any) => {
    try {
      const response = await fetch('/api/slideshow/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...ssData,
          username: user?.username,
          role: user?.role
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleUpdateSchoolSettings = async (schData: any) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...schData,
          username: user?.username,
          role: user?.role
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const handleRestoreDb = async (backupData: any) => {
    try {
      const response = await fetch('/api/database/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          backup_data: backupData,
          username: user?.username,
          role: user?.role
        })
      });
      if (response.ok) {
        await refreshAllData();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-800 dark:text-gray-100 transition-colors duration-300">
      
      {/* 1. Header Navigation Bar (Hidden in TV Lobby mode & printing) */}
      {currentView !== 'slideshow' && (
        <Navbar
          currentView={currentView}
          onNavigate={setCurrentView}
          darkMode={darkMode}
          setDarkMode={handleSetDarkMode}
          user={user}
          onLogout={handleLogout}
          onOpenLogin={() => setShowLoginModal(true)}
          schoolLogo={schoolSettings.logo}
          schoolName={schoolSettings.school_name}
        />
      )}

      {/* 2. Main Page Container body */}
      <div className={`flex-1 ${currentView !== 'slideshow' ? 'py-8' : ''}`}>
        
        {currentView === 'home' && (
          <HomeView
            albums={albums}
            photos={photos}
            videos={videos}
            visitorCount={guests.length}
            schoolSettings={schoolSettings}
            onNavigate={setCurrentView}
            onSelectPhoto={setSelectedLightboxPhoto}
          />
        )}

        {currentView === 'gallery' && (
          <GalleryView
            albums={albums}
            photos={photos}
            onSelectPhoto={setSelectedLightboxPhoto}
          />
        )}

        {currentView === 'videos' && (
          <VideoView
            videos={videos}
          />
        )}

        {currentView === 'slideshow' && (
          <TvLobbyView
            photos={photos}
            videos={videos}
            slideshowSettings={slideshowSettings}
            schoolSettings={schoolSettings}
          />
        )}

        {currentView === 'guestbook' && (
          <GuestbookView
            guests={guests}
            onSubmitGuest={handleAddGuest}
          />
        )}

        {currentView === 'about' && (
          <AboutView
            schoolSettings={schoolSettings}
          />
        )}

        {/* Admin Dashboard view */}
        {currentView === 'admin' && user && (
          <AdminDashboardView
            user={user}
            stats={dashboardStats}
            albums={albums}
            photos={photos}
            videos={videos}
            guests={guests}
            slideshowSettings={slideshowSettings}
            schoolSettings={schoolSettings}
            logs={logs}
            onAddAlbum={handleAddAlbum}
            onEditAlbum={handleEditAlbum}
            onDeleteAlbum={handleDeleteAlbum}
            onAddPhoto={handleAddPhoto}
            onDeletePhoto={handleDeletePhoto}
            onAddVideo={handleAddVideo}
            onDeleteVideo={handleDeleteVideo}
            onUpdateSlideshowSettings={handleUpdateSlideshowSettings}
            onUpdateSchoolSettings={handleUpdateSchoolSettings}
            onRestoreDb={handleRestoreDb}
          />
        )}

      </div>

      {/* 3. Universal Footer block */}
      {currentView !== 'slideshow' && (
        <footer className="py-6 border-t border-gray-100 dark:border-gray-850 text-center text-xs text-gray-400 no-print transition-colors">
          <div className="max-w-7xl mx-auto px-4">
            <p className="font-semibold tracking-wide uppercase text-[10px] text-amber-500">© {new Date().getFullYear()} {schoolSettings.school_name}</p>
            <p className="mt-1">Digital Documentation Center - Hak Cipta Dilindungi Undang-Undang.</p>
          </div>
        </footer>
      )}

      {/* --- PRINT ONLY GUEST REPORT PRINT VIEW (Triggered via window.print()) --- */}
      <div className="hidden print-only p-8 text-black bg-white space-y-6">
        <div className="text-center border-b pb-4">
          <h1 className="text-xl font-bold uppercase">{schoolSettings.school_name}</h1>
          <p className="text-xs text-gray-500">{schoolSettings.school_address}</p>
          <h2 className="text-sm font-bold tracking-widest mt-3 uppercase text-gray-700">Laporan Riwayat Buku Tamu Digital</h2>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b-2 font-bold text-gray-600">
              <th className="py-2">No Kunjungan</th>
              <th className="py-2">Nama Pengunjung</th>
              <th className="py-2">Hubungan / Instansi</th>
              <th className="py-2">No HP</th>
              <th className="py-2">Tujuan</th>
              <th className="py-2">Keperluan Kunjungan</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {guests.map((g) => (
              <tr key={g.id} className="py-2.5">
                <td className="py-2 font-mono font-bold text-gray-700">{g.guest_number}</td>
                <td className="py-2 font-bold">{g.name}</td>
                <td className="py-2 text-gray-600">{g.institution}</td>
                <td className="py-2 font-mono">{g.phone}</td>
                <td className="py-2">{g.target_person}</td>
                <td className="py-2 italic">"{g.purpose}"</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pt-10 flex justify-between text-xs text-gray-500">
          <span>Dicetak otomatis pada: {new Date().toLocaleString('id-ID')}</span>
          <span className="border-t w-48 text-center pt-2 mt-12 font-bold text-black">Kepala SMAN 1 Teluk Kuantan</span>
        </div>
      </div>

      {/* --- OVERLAY FLOAT LIGHTBOX MODAL --- */}
      {selectedLightboxPhoto && (
        <Lightbox
          media={selectedLightboxPhoto}
          onClose={() => setSelectedLightboxPhoto(null)}
          onPrev={handleLightboxPrev}
          onNext={handleLightboxNext}
        />
      )}

      {/* --- FLOATING ADMIN LOGIN OVERLAY DIALOG --- */}
      {showLoginModal && (
        <div className="fixed inset-0 z-100 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in no-print" id="login-modal-overlay">
          <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative space-y-6">
            
            {/* Close Button */}
            <button
              onClick={() => {
                setShowLoginModal(false);
                setLoginError('');
                setLoginUsername('');
                setLoginPassword('');
              }}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              id="login-close-btn"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Shield Icon header */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-300 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-display font-black text-gray-900 dark:text-white text-lg">Masuk Panel Admin</h3>
              <p className="text-xs text-gray-400">Gunakan akun Guru, Operator, atau Admin Sekolah Anda.</p>
            </div>

            {/* Login form body */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block">Username</label>
                <input
                  type="text"
                  required
                  placeholder="admin / guru / operator"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                  id="login-input-username"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-white"
                  id="login-input-password"
                />
              </div>

              {loginError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 rounded-lg text-xs flex items-center space-x-2" id="login-error-alert">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-900 dark:bg-blue-600 hover:bg-blue-950 dark:hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all active:scale-95"
                id="login-submit-btn"
              >
                Autentikasi & Masuk
              </button>

            </form>

            <div className="bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 p-3 rounded-xl text-[10px] text-gray-400 leading-normal space-y-1 text-center">
              <span className="font-bold text-gray-500 uppercase tracking-wider block">Kredensial Default (Latihan):</span>
              <p>Admin: <span className="font-mono text-gray-600 dark:text-gray-300">admin</span> / <span className="font-mono text-gray-600 dark:text-gray-300 font-bold">admin123</span></p>
              <p>Guru: <span className="font-mono text-gray-600 dark:text-gray-300">guru</span> / <span className="font-mono text-gray-600 dark:text-gray-300 font-bold">guru123</span></p>
              <p>Operator: <span className="font-mono text-gray-600 dark:text-gray-300">operator</span> / <span className="font-mono text-gray-600 dark:text-gray-300 font-bold">operator123</span></p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
