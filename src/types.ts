/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'guru' | 'operator' | 'visitor';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
}

export interface Album {
  id: string;
  name: string;
  category: string;
  cover: string;
  description: string;
  created_at: string;
}

export interface Photo {
  id: string;
  album_id: string;
  title: string;
  caption: string;
  filename: string; // Base64 or local static URL
  tags: string[];
  category: string;
  event_date: string;
  location: string;
  teacher: string;
  person_in_charge: string;
  uploaded_by: string;
  created_at: string;
}

export interface Video {
  id: string;
  album_id: string;
  title: string;
  caption: string;
  filename: string; // Static URL or YouTube embed / uploaded video URL
  duration: string;
  tags: string[];
  event_date: string;
  location: string;
  uploaded_by: string;
  created_at: string;
}

export interface Guestbook {
  id: string;
  name: string;
  institution: string;
  phone: string;
  purpose: string;
  target_person: string;
  target_teacher: string;
  photo_url: string; // Base64 selfie
  signature_url: string; // Base64 signature
  guest_number: string;
  created_at: string;
}

export interface SlideshowSettings {
  selected_albums: string[];
  running_text: string;
  info_text: string;
  transition_speed: number; // in seconds
}

export interface SchoolSettings {
  school_name: string;
  school_address: string;
  about_us: string;
  logo: string;
}

export interface ActivityLog {
  id: string;
  username: string;
  role: UserRole;
  action: string;
  details: string;
  created_at: string;
}

export interface DashboardStats {
  total_photos: number;
  total_videos: number;
  total_albums: number;
  total_visitors: number;
  recent_photos: Photo[];
  recent_videos: Video[];
  recent_logs: ActivityLog[];
  category_stats: Record<string, number>;
}
