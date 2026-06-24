/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { 
  Album, 
  Photo, 
  Video, 
  Guestbook, 
  SlideshowSettings, 
  SchoolSettings, 
  ActivityLog, 
  User,
  UserRole
} from '../types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

interface DbStructure {
  users: User[];
  albums: Album[];
  photos: Photo[];
  videos: Video[];
  guestbook: Guestbook[];
  slideshow: SlideshowSettings;
  settings: SchoolSettings;
  activity_logs: ActivityLog[];
}

// Initial placeholder image data for seed data (SVG inline representations or reliable gradients)
const DEFAULT_LOGO_BASE64 = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="45" fill="%230F52BA" stroke="%23D4AF37" stroke-width="4"/><polygon points="50,15 80,45 80,80 20,80 20,45" fill="%23FFFFFF"/><polygon points="50,15 65,45 35,45" fill="%23D4AF37"/><rect x="40" y="55" width="20" height="25" fill="%230F52BA"/><text x="50" y="40" font-family="sans-serif" font-size="8" font-weight="bold" fill="%230F52BA" text-anchor="middle">SMAN 1</text><text x="50" y="70" font-family="sans-serif" font-size="6" font-weight="bold" fill="%23FFFFFF" text-anchor="middle">TELUK KUANTAN</text></svg>`;

const SEED_DATA: DbStructure = {
  users: [
    { id: '1', username: 'admin', name: 'Administrator Sekolah', role: 'admin' },
    { id: '2', username: 'guru', name: 'Pak Rahmat Apriono, S.Pd', role: 'guru' },
    { id: '3', username: 'operator', name: 'Siti Aminah', role: 'operator' }
  ],
  albums: [
    {
      id: 'alb-1',
      name: 'Peringatan Hari Guru Nasional 2026',
      category: 'Guru',
      cover: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=60',
      description: 'Dokumentasi upacara, pemotongan tumpeng, dan persembahan seni siswa untuk majelis guru SMAN 1 Teluk Kuantan.',
      created_at: '2026-05-25T08:00:00.000Z'
    },
    {
      id: 'alb-2',
      name: 'Proyek P5 - Rekayasa & Teknologi',
      category: 'P5',
      cover: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&auto=format&fit=crop&q=60',
      description: 'Pameran karya Projek Penguatan Profil Pelajar Pancasila (P5) bertema digitalisasi sekolah oleh kelas X dan XI.',
      created_at: '2026-06-10T09:30:00.000Z'
    },
    {
      id: 'alb-3',
      name: 'Persiapan OSN Tingkat Provinsi 2026',
      category: 'OSN',
      cover: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=60',
      description: 'Bimbingan intensif siswa-siswi berprestasi dalam bidang Informatika, Astronomi, Matematika, dan Fisika.',
      created_at: '2026-06-15T14:00:00.000Z'
    },
    {
      id: 'alb-4',
      name: 'Pelantikan Pengurus OSIS 2026/2027',
      category: 'OSIS',
      cover: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60',
      description: 'Serah terima jabatan pengurus OSIS lama ke pengurus baru periode 2026/2027 dipimpin langsung Kepala Sekolah.',
      created_at: '2026-05-12T07:30:00.000Z'
    }
  ],
  photos: [
    {
      id: 'ph-1',
      album_id: 'alb-1',
      title: 'Upacara Khidmat Hari Guru',
      caption: 'Peserta didik SMAN 1 Teluk Kuantan mengikuti kegiatan upacara Hari Guru Nasional dengan penuh khidmat di lapangan utama.',
      filename: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=60',
      tags: ['Hari Guru', 'Upacara', 'Majelis Guru'],
      category: 'Guru',
      event_date: '2026-05-25',
      location: 'Lapangan Utama Sekolah',
      teacher: 'Drs. H. Saprianto, M.Pd',
      person_in_charge: 'OSIS SMAN 1',
      uploaded_by: 'admin',
      created_at: '2026-05-25T10:00:00.000Z'
    },
    {
      id: 'ph-2',
      album_id: 'alb-1',
      title: 'Pemotongan Tumpeng Simbolis',
      caption: 'Kepala Sekolah melakukan pemotongan tumpeng didampingi oleh seluruh wakil kepala sekolah sebagai rasa syukur di Hari Guru.',
      filename: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60',
      tags: ['Tumpeng', 'Hari Guru', 'Syukuran'],
      category: 'Guru',
      event_date: '2026-05-25',
      location: 'Aula SMAN 1 Teluk Kuantan',
      teacher: 'Drs. H. Saprianto, M.Pd',
      person_in_charge: 'Humas SMAN 1',
      uploaded_by: 'admin',
      created_at: '2026-05-25T11:30:00.000Z'
    },
    {
      id: 'ph-3',
      album_id: 'alb-2',
      title: 'Presentasi Proyek P5 Smart Green Greenhouse',
      caption: 'Siswa kelas XI IPA memperagakan miniatur greenhouse berbasis IoT untuk penyiraman otomatis di depan guru penilai.',
      filename: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&auto=format&fit=crop&q=60',
      tags: ['P5', 'Teknologi', 'IoT', 'Kurikulum Merdeka'],
      category: 'P5',
      event_date: '2026-06-10',
      location: 'Laboratorium Biologi',
      teacher: 'Rahmat Apriono, S.Pd',
      person_in_charge: 'Budi Hartono (XI IPA 1)',
      uploaded_by: 'guru',
      created_at: '2026-06-10T12:00:00.000Z'
    },
    {
      id: 'ph-4',
      album_id: 'alb-3',
      title: 'Bimbingan OSN Informatika',
      caption: 'Peserta didik SMAN 1 Teluk Kuantan mengikuti bimbingan OSN Informatika tingkat Provinsi dengan fokus mempelajari Algoritma dan Pemrograman Graf.',
      filename: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=60',
      tags: ['OSN', 'Informatika', 'Prestasi'],
      category: 'OSN',
      event_date: '2026-06-15',
      location: 'Laboratorium Komputer 2',
      teacher: 'Rahmat Apriono, S.Pd',
      person_in_charge: 'Salsa Kirana (XII IPA 3)',
      uploaded_by: 'guru',
      created_at: '2026-06-15T16:00:00.000Z'
    }
  ],
  videos: [
    {
      id: 'vid-1',
      album_id: 'alb-1',
      title: 'Video Teaser Hari Guru SMAN 1 Teluk Kuantan',
      caption: 'Cuplikan video sinematik ungkapan terima kasih siswa kepada seluruh jajaran pendidik SMAN 1 Teluk Kuantan.',
      filename: 'https://assets.mixkit.co/videos/preview/mixkit-holding-a-cellphone-pointing-at-the-screen-41712-large.mp4',
      duration: '01:30',
      tags: ['Hari Guru', 'Sinematik', 'Teaser'],
      event_date: '2026-05-25',
      location: 'Lingkungan Sekolah SMAN 1',
      uploaded_by: 'admin',
      created_at: '2026-05-25T13:00:00.000Z'
    }
  ],
  guestbook: [
    {
      id: 'gst-1',
      name: 'Dr. H. Kamsol, MM',
      institution: 'Dinas Pendidikan Provinsi Riau',
      phone: '081234567890',
      purpose: 'Kunjungan kerja monitoring evaluasi pelaksanaan Kurikulum Merdeka di Kabupaten Kuantan Singingi.',
      target_person: 'Kepala Sekolah Drs. H. Saprianto, M.Pd',
      target_teacher: 'Saprianto',
      photo_url: '', // Empty means using standard placeholder
      signature_url: '',
      guest_number: '001/SMAN1-TK/2026',
      created_at: '2026-06-15T09:15:00.000Z'
    },
    {
      id: 'gst-2',
      name: 'Ir. Ahmad Subagio',
      institution: 'PT. Riau Andalan Pulp & Paper (RAPP)',
      phone: '085376543210',
      purpose: 'Sosialisasi program beasiswa prestasi perkuliahan ke siswa-siswi kelas XII SMAN 1 Teluk Kuantan.',
      target_person: 'Wakil Kepala Sekolah Bidang Kesiswaan',
      target_teacher: 'Hj. Rosmaniar, M.Pd',
      photo_url: '',
      signature_url: '',
      guest_number: '002/SMAN1-TK/2026',
      created_at: '2026-06-20T10:45:00.000Z'
    }
  ],
  slideshow: {
    selected_albums: ['alb-1', 'alb-2', 'alb-3'],
    running_text: 'Selamat Datang di SMAN 1 Teluk Kuantan Digital Documentation Center. Budayakan literasi digital, ukir prestasi terbaik bagi bangsa! Jam Kunjungan Buku Tamu Digital dibuka pukul 07.30 s/d 16.00 WIB.',
    info_text: 'Sekolah Rujukan Nasional - Terakreditasi A',
    transition_speed: 10
  },
  settings: {
    school_name: 'SMAN 1 TELUK KUANTAN',
    school_address: 'Jl. Jenderal Sudirman No.1, Simpang Tiga, Teluk Kuantan, Kuantan Singingi, Riau 29566',
    about_us: 'SMAN 1 Teluk Kuantan didirikan pada tahun 1957 dan merupakan salah satu Sekolah Menengah Atas tertua serta berprestasi di Provinsi Riau. Sekolah ini berkomitmen melahirkan generasi unggul yang berkarakter Pancasila, kompeten secara akademis, dan menguasai literasi teknologi informasi di era global.',
    logo: DEFAULT_LOGO_BASE64
  },
  activity_logs: [
    {
      id: 'log-1',
      username: 'system',
      role: 'visitor',
      action: 'Inisialisasi Database',
      details: 'Sistem mendeteksi database kosong dan melakukan seeding data default sekolah.',
      created_at: '2026-06-23T21:23:54.000Z'
    }
  ]
};

// Ensure directories exist
function initDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function getDb(): DbStructure {
  initDirectories();
  if (!fs.existsSync(DB_FILE)) {
    saveDb(SEED_DATA);
    return SEED_DATA;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const db = JSON.parse(raw);
    
    // Ensure all critical root keys exist (migration safeguard)
    const keys: (keyof DbStructure)[] = [
      'users', 'albums', 'photos', 'videos', 'guestbook', 'slideshow', 'settings', 'activity_logs'
    ];
    let dirty = false;
    keys.forEach(k => {
      if (!db[k]) {
        db[k] = SEED_DATA[k];
        dirty = true;
      }
    });
    if (dirty) {
      saveDb(db);
    }
    return db;
  } catch (err) {
    console.error('Database read error, reverting to seed:', err);
    saveDb(SEED_DATA);
    return SEED_DATA;
  }
}

export function saveDb(data: DbStructure) {
  initDirectories();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function logActivity(username: string, role: UserRole, action: string, details: string) {
  const db = getDb();
  const newLog: ActivityLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    username,
    role,
    action,
    details,
    created_at: new Date().toISOString()
  };
  db.activity_logs.unshift(newLog); // prepend to see latest first
  // limit logs to 500
  if (db.activity_logs.length > 500) {
    db.activity_logs = db.activity_logs.slice(0, 500);
  }
  saveDb(db);
}

// Media file saver
export function saveMediaFile(filename: string, base64Content: string): string {
  initDirectories();
  
  // Clean up base64 header if present
  const base64Data = base64Content.replace(/^data:.*?;base64,/, "");
  const buffer = Buffer.from(base64Data, 'base64');
  
  // Create safe filename
  const ext = path.extname(filename) || '.jpg';
  const nameWithoutExt = path.basename(filename, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
  const uniqueName = `${nameWithoutExt}-${Date.now()}${ext}`;
  
  const filePath = path.join(UPLOADS_DIR, uniqueName);
  fs.writeFileSync(filePath, buffer);
  
  return `/uploads/${uniqueName}`;
}

export { UPLOADS_DIR };
