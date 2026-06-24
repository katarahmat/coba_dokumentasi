/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { 
  getDb, 
  saveDb, 
  logActivity, 
  saveMediaFile, 
  UPLOADS_DIR 
} from './src/server/database';
import { UserRole } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limits for base64 uploads (selfie, signatures, watermarked photos)
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Static serving for uploaded files
  app.use('/uploads', express.static(UPLOADS_DIR));

  // --- API ROUTES ---

  // Auth endpoint
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    // In this robust, simplified setup we check default passwords
    // admin -> admin123, guru -> guru123, operator -> operator123
    let role: UserRole | null = null;
    let name = '';

    if (username === 'admin' && password === 'admin123') {
      role = 'admin';
      name = 'Administrator Sekolah';
    } else if (username === 'guru' && password === 'guru123') {
      role = 'guru';
      name = 'Pak Rahmat Apriono, S.Pd';
    } else if (username === 'operator' && password === 'operator123') {
      role = 'operator';
      name = 'Siti Aminah';
    }

    if (role) {
      logActivity(username, role, 'Login Pengguna', `User ${username} berhasil melakukan login ke sistem.`);
      res.json({ success: true, user: { username, name, role } });
    } else {
      res.status(401).json({ success: false, message: 'Username atau password salah!' });
    }
  });

  // Get dashboard statistics
  app.get('/api/stats', (req, res) => {
    const db = getDb();
    
    const categoryStats: Record<string, number> = {};
    db.photos.forEach(p => {
      categoryStats[p.category] = (categoryStats[p.category] || 0) + 1;
    });

    res.json({
      total_photos: db.photos.length,
      total_videos: db.videos.length,
      total_albums: db.albums.length,
      total_visitors: db.guestbook.length,
      recent_photos: db.photos.slice(0, 6),
      recent_videos: db.videos.slice(0, 4),
      recent_logs: db.activity_logs.slice(0, 10),
      category_stats: categoryStats
    });
  });

  // --- ALBUM ENDPOINTS ---
  app.get('/api/albums', (req, res) => {
    const db = getDb();
    res.json(db.albums);
  });

  app.post('/api/albums', (req, res) => {
    const { name, category, cover, description, username, role } = req.body;
    if (!name || !category) {
      return res.status(400).json({ error: 'Nama album dan kategori wajib diisi.' });
    }

    const db = getDb();
    const newAlbum = {
      id: `alb-${Date.now()}`,
      name,
      category,
      cover: cover || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60',
      description: description || '',
      created_at: new Date().toISOString()
    };

    db.albums.unshift(newAlbum);
    saveDb(db);
    logActivity(username || 'anonymous', role || 'visitor', 'Tambah Album', `Membuat album baru: "${name}"`);
    res.status(201).json(newAlbum);
  });

  app.put('/api/albums/:id', (req, res) => {
    const { id } = req.params;
    const { name, category, cover, description, username, role } = req.body;

    const db = getDb();
    const index = db.albums.findIndex(a => a.id === id);
    if (index === -1) return res.status(404).json({ error: 'Album tidak ditemukan' });

    db.albums[index] = {
      ...db.albums[index],
      name: name || db.albums[index].name,
      category: category || db.albums[index].category,
      cover: cover || db.albums[index].cover,
      description: description || db.albums[index].description
    };

    saveDb(db);
    logActivity(username || 'anonymous', role || 'visitor', 'Edit Album', `Mengubah metadata album: "${name}"`);
    res.json(db.albums[index]);
  });

  app.delete('/api/albums/:id', (req, res) => {
    const { id } = req.params;
    const { username, role } = req.query;

    const db = getDb();
    const index = db.albums.findIndex(a => a.id === id);
    if (index === -1) return res.status(404).json({ error: 'Album tidak ditemukan' });

    const albumName = db.albums[index].name;
    db.albums.splice(index, 1);
    
    // Cascading deletion of photos and videos in this album
    db.photos = db.photos.filter(p => p.album_id !== id);
    db.videos = db.videos.filter(v => v.album_id !== id);

    saveDb(db);
    logActivity(String(username) || 'anonymous', (role as UserRole) || 'visitor', 'Hapus Album', `Menghapus album "${albumName}" beserta seluruh isinya.`);
    res.json({ success: true });
  });

  // --- PHOTO ENDPOINTS ---
  app.get('/api/photos', (req, res) => {
    const db = getDb();
    res.json(db.photos);
  });

  app.post('/api/photos', (req, res) => {
    const { 
      album_id, title, caption, file_data, filename, tags, 
      category, event_date, location, teacher, person_in_charge, 
      username, role 
    } = req.body;

    if (!album_id || !title || !caption || !file_data) {
      return res.status(400).json({ error: 'Data foto tidak lengkap.' });
    }

    try {
      const db = getDb();
      // Handle file save
      let mediaUrl = '';
      if (file_data.startsWith('http://') || file_data.startsWith('https://')) {
        mediaUrl = file_data;
      } else {
        mediaUrl = saveMediaFile(filename || 'photo.jpg', file_data);
      }

      const newPhoto = {
        id: `ph-${Date.now()}`,
        album_id,
        title,
        caption,
        filename: mediaUrl,
        tags: Array.isArray(tags) ? tags : (tags ? String(tags).split(',').map(t => t.trim()) : []),
        category: category || 'Kegiatan lainnya',
        event_date: event_date || new Date().toISOString().split('T')[0],
        location: location || 'SMAN 1 Teluk Kuantan',
        teacher: teacher || '',
        person_in_charge: person_in_charge || '',
        uploaded_by: username || 'admin',
        created_at: new Date().toISOString()
      };

      db.photos.unshift(newPhoto);
      
      // Update album cover if it was default
      const albumIndex = db.albums.findIndex(a => a.id === album_id);
      if (albumIndex !== -1 && db.albums[albumIndex].cover.includes('unsplash.com/photo-1540575467063-178a50c2df87')) {
        db.albums[albumIndex].cover = mediaUrl;
      }

      saveDb(db);
      logActivity(username || 'anonymous', role || 'visitor', 'Upload Foto', `Mengunggah foto baru: "${title}"`);
      res.status(201).json(newPhoto);
    } catch (error: any) {
      res.status(500).json({ error: 'Gagal mengunggah foto: ' + error.message });
    }
  });

  app.delete('/api/photos/:id', (req, res) => {
    const { id } = req.params;
    const { username, role } = req.query;

    const db = getDb();
    const index = db.photos.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ error: 'Foto tidak ditemukan' });

    const title = db.photos[index].title;
    db.photos.splice(index, 1);
    saveDb(db);
    logActivity(String(username) || 'anonymous', (role as UserRole) || 'visitor', 'Hapus Foto', `Menghapus foto: "${title}"`);
    res.json({ success: true });
  });

  // --- VIDEO ENDPOINTS ---
  app.get('/api/videos', (req, res) => {
    const db = getDb();
    res.json(db.videos);
  });

  app.post('/api/videos', (req, res) => {
    const { 
      album_id, title, caption, file_url, duration, tags, 
      event_date, location, username, role 
    } = req.body;

    if (!album_id || !title || !caption || !file_url) {
      return res.status(400).json({ error: 'Data video tidak lengkap.' });
    }

    const db = getDb();
    const newVideo = {
      id: `vid-${Date.now()}`,
      album_id,
      title,
      caption,
      filename: file_url,
      duration: duration || '00:00',
      tags: Array.isArray(tags) ? tags : (tags ? String(tags).split(',').map(t => t.trim()) : []),
      event_date: event_date || new Date().toISOString().split('T')[0],
      location: location || 'SMAN 1 Teluk Kuantan',
      uploaded_by: username || 'admin',
      created_at: new Date().toISOString()
    };

    db.videos.unshift(newVideo);
    saveDb(db);
    logActivity(username || 'anonymous', role || 'visitor', 'Upload Video', `Menambahkan tautan video: "${title}"`);
    res.status(201).json(newVideo);
  });

  app.delete('/api/videos/:id', (req, res) => {
    const { id } = req.params;
    const { username, role } = req.query;

    const db = getDb();
    const index = db.videos.findIndex(v => v.id === id);
    if (index === -1) return res.status(404).json({ error: 'Video tidak ditemukan' });

    const title = db.videos[index].title;
    db.videos.splice(index, 1);
    saveDb(db);
    logActivity(String(username) || 'anonymous', (role as UserRole) || 'visitor', 'Hapus Video', `Menghapus video: "${title}"`);
    res.json({ success: true });
  });

  // --- GUESTBOOK ENDPOINTS ---
  app.get('/api/guestbook', (req, res) => {
    const db = getDb();
    res.json(db.guestbook);
  });

  app.post('/api/guestbook', (req, res) => {
    const { name, institution, phone, purpose, target_person, target_teacher, photo_data, signature_data } = req.body;

    if (!name || !phone || !purpose) {
      return res.status(400).json({ error: 'Nama, No HP, dan Keperluan wajib diisi.' });
    }

    try {
      const db = getDb();
      
      // Save selfie photo if base64
      let photoUrl = '';
      if (photo_data) {
        photoUrl = saveMediaFile('selfie.png', photo_data);
      }

      // Save signature photo if base64
      let signatureUrl = '';
      if (signature_data) {
        signatureUrl = saveMediaFile('signature.png', signature_data);
      }

      // Format Guest Number: XXX/SMAN1-TK/YEAR
      const nextNum = String(db.guestbook.length + 1).padStart(3, '0');
      const year = new Date().getFullYear();
      const guestNumber = `${nextNum}/SMAN1-TK/${year}`;

      const newGuest = {
        id: `gst-${Date.now()}`,
        name,
        institution: institution || 'Umum / Pribadi',
        phone,
        purpose,
        target_person: target_person || 'Lobby Utama',
        target_teacher: target_teacher || '',
        photo_url: photoUrl,
        signature_url: signatureUrl,
        guest_number: guestNumber,
        created_at: new Date().toISOString()
      };

      db.guestbook.unshift(newGuest);
      saveDb(db);
      logActivity('visitor', 'visitor', 'Registrasi Buku Tamu', `Tamu baru terdaftar: "${name}" dari "${institution}" dengan No Tamu ${guestNumber}.`);
      res.status(201).json(newGuest);
    } catch (err: any) {
      res.status(500).json({ error: 'Gagal meregistrasi buku tamu: ' + err.message });
    }
  });

  // --- SLIDESHOW SETTINGS ---
  app.get('/api/slideshow/settings', (req, res) => {
    const db = getDb();
    res.json(db.slideshow);
  });

  app.put('/api/slideshow/settings', (req, res) => {
    const { selected_albums, running_text, info_text, transition_speed, username, role } = req.body;

    const db = getDb();
    db.slideshow = {
      selected_albums: selected_albums || db.slideshow.selected_albums,
      running_text: running_text !== undefined ? running_text : db.slideshow.running_text,
      info_text: info_text !== undefined ? info_text : db.slideshow.info_text,
      transition_speed: transition_speed || db.slideshow.transition_speed
    };

    saveDb(db);
    logActivity(username || 'anonymous', role || 'visitor', 'Ubah Slideshow Lobby', 'Memperbarui pengaturan running text dan album monitor TV Lobby.');
    res.json(db.slideshow);
  });

  // --- SCHOOL SETTINGS ---
  app.get('/api/settings', (req, res) => {
    const db = getDb();
    res.json(db.settings);
  });

  app.put('/api/settings', (req, res) => {
    const { school_name, school_address, about_us, logo, username, role } = req.body;

    const db = getDb();
    db.settings = {
      school_name: school_name || db.settings.school_name,
      school_address: school_address || db.settings.school_address,
      about_us: about_us || db.settings.about_us,
      logo: logo || db.settings.logo
    };

    saveDb(db);
    logActivity(username || 'anonymous', role || 'visitor', 'Ubah Pengaturan Sekolah', 'Memperbarui nama, profil umum, atau logo instansi sekolah.');
    res.json(db.settings);
  });

  // --- LOGS ---
  app.get('/api/logs', (req, res) => {
    const db = getDb();
    res.json(db.activity_logs);
  });

  // --- BACKUP & RESTORE ---
  app.get('/api/database/backup', (req, res) => {
    const db = getDb();
    res.setHeader('Content-disposition', 'attachment; filename=sman1_tk_digital_doc_backup.json');
    res.setHeader('Content-type', 'application/json');
    res.write(JSON.stringify(db, null, 2));
    res.end();
  });

  app.post('/api/database/restore', (req, res) => {
    const { backup_data, username, role } = req.body;
    if (!backup_data || typeof backup_data !== 'object') {
      return res.status(400).json({ error: 'Data backup tidak valid.' });
    }

    try {
      saveDb(backup_data);
      logActivity(username || 'admin', role || 'admin', 'Restore Database', 'Melakukan pemulihan database sistem secara penuh dari file eksternal.');
      res.json({ success: true, message: 'Database berhasil direstore!' });
    } catch (err: any) {
      res.status(500).json({ error: 'Gagal melakukan restore: ' + err.message });
    }
  });

  // --- MYSQL SCHEMA GENERATOR FOR EXPORT ---
  app.get('/api/database/mysql-schema', (req, res) => {
    const schemaSql = `-- ========================================================
-- DATABASE STRUCTURE SMAN 1 TELUK KUANTAN DIGITAL DOCUMENTATION CENTER
-- Target Engine: MySQL 5.7+ / 8.0+
-- Generated Date: 2026-06-24
-- ========================================================

CREATE DATABASE IF NOT EXISTS sman1_tk_digital_doc;
USE sman1_tk_digital_doc;

-- --------------------------------------------------------
-- Table structure for users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'guru', 'operator') NOT NULL DEFAULT 'guru',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for albums
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS albums (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  cover TEXT,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for photos
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS photos (
  id VARCHAR(50) PRIMARY KEY,
  album_id VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  caption TEXT NOT NULL,
  filename VARCHAR(500) NOT NULL,
  tags VARCHAR(255), -- Comma-separated tags
  category VARCHAR(100) NOT NULL,
  event_date DATE NOT NULL,
  location VARCHAR(255),
  teacher VARCHAR(100),
  person_in_charge VARCHAR(100),
  uploaded_by VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Full-text search index on title, caption, location and tags
ALTER TABLE photos ADD FULLTEXT INDEX ft_photo_search (title, caption, location, tags);

-- --------------------------------------------------------
-- Table structure for videos
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(50) PRIMARY KEY,
  album_id VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  caption TEXT NOT NULL,
  filename VARCHAR(500) NOT NULL,
  duration VARCHAR(10) NOT NULL,
  tags VARCHAR(255),
  event_date DATE NOT NULL,
  location VARCHAR(255),
  uploaded_by VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE videos ADD FULLTEXT INDEX ft_video_search (title, caption, location, tags);

-- --------------------------------------------------------
-- Table structure for guestbook
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS guestbook (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  institution VARCHAR(150),
  phone VARCHAR(20) NOT NULL,
  purpose TEXT NOT NULL,
  target_person VARCHAR(100),
  target_teacher VARCHAR(100),
  photo_url TEXT, -- Selfie base64 or relative file path
  signature_url TEXT, -- Canvas signature base64 or relative file path
  guest_number VARCHAR(50) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for slideshow
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS slideshow (
  id INT AUTO_INCREMENT PRIMARY KEY,
  selected_albums TEXT NOT NULL, -- JSON formatted array
  running_text TEXT,
  info_text VARCHAR(255),
  transition_speed INT DEFAULT 10
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for settings
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  school_name VARCHAR(150) NOT NULL,
  school_address TEXT,
  about_us TEXT,
  logo LONGTEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for activity_logs
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_logs (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  role VARCHAR(20) NOT NULL,
  action VARCHAR(100) NOT NULL,
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Seed Initial School Admin Data
-- --------------------------------------------------------
INSERT INTO users (username, password_hash, name, role) VALUES 
('admin', 'admin123_hash', 'Administrator Sekolah', 'admin'),
('guru', 'guru123_hash', 'Pak Rahmat Apriono, S.Pd', 'guru'),
('operator', 'operator123_hash', 'Siti Aminah', 'operator')
ON DUPLICATE KEY UPDATE username=username;
`;

    res.setHeader('Content-disposition', 'attachment; filename=sman1_tk_mysql_schema.sql');
    res.setHeader('Content-type', 'text/plain');
    res.write(schemaSql);
    res.end();
  });

  // --- INTEGRATION WITH VITE MIDDLEWARE ---

  const isProduction = process.env.NODE_ENV === 'production' || __filename.endsWith('.cjs');

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = __dirname;
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SERVER] SMAN 1 Teluk Kuantan Documentation Center server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
