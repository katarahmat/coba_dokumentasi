/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Award, 
  BookOpen, 
  GraduationCap, 
  MapPin, 
  Calendar, 
  Compass, 
  Sparkles,
  Map,
  Clock
} from 'lucide-react';
import { SchoolSettings } from '../types';

interface AboutViewProps {
  schoolSettings: SchoolSettings;
}

export default function AboutView({
  schoolSettings
}: AboutViewProps) {
  
  const achievements = [
    { title: 'Sekolah Rujukan Nasional', desc: 'Terpilih sebagai salah satu sekolah model percontohan Kurikulum Merdeka tingkat nasional.', icon: Compass },
    { title: 'Akreditasi A', desc: 'Mempertahankan peringkat Akreditasi A Unggul secara berturut-turut dengan skor sangat tinggi.', icon: Award },
    { title: 'Juara OSN Tingkat Provinsi', desc: 'Meloloskan kontingen rutin setiap tahun di tingkat Nasional untuk bidang informatika dan matematika.', icon: GraduationCap },
  ];

  const values = [
    { label: 'Beriman', desc: 'Membentuk insan yang bertaqwa kepada Tuhan Yang Maha Esa.' },
    { label: 'Berprestasi', desc: 'Unggul dalam bidang akademik maupun non-akademik di tingkat regional.' },
    { label: 'Berkarakter', desc: 'Mengamalkan nilai-nilai luhur Pancasila dalam keseharian siswa.' },
    { label: 'Berwawasan Global', desc: 'Mampu beradaptasi dengan perkembangan literasi teknologi digital.' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-fade-in space-y-12">
      
      {/* Hero Header Section */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-block px-2.5 py-1 bg-amber-500 text-blue-950 font-bold text-[10px] rounded uppercase tracking-wider">
          Profil Institusi
        </span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-blue-900 dark:text-blue-400 tracking-tight leading-none uppercase">
          Tentang SMAN 1 Teluk Kuantan
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Membina generasi bangsa yang cerdas, berkarakter mulia, dan siap bersaing di era digital sejak tahun 1957.
        </p>
      </section>

      {/* Main Info Card grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center pt-4">
        
        {/* Banner Mockup Image */}
        <div className="relative aspect-video rounded-xl overflow-hidden shadow bg-slate-900 border border-slate-200 dark:border-slate-800">
          <img 
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80" 
            alt="Gedung SMAN 1 Teluk Kuantan" 
            className="w-full h-full object-cover opacity-85"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 to-transparent" />
          <div className="absolute bottom-6 left-6 text-white space-y-1">
            <h3 className="font-display font-bold text-lg uppercase tracking-wider">Gedung Utama</h3>
            <span className="text-xs text-amber-400 block font-mono">SMAN 1 Teluk Kuantan, Riau</span>
          </div>
        </div>

        {/* Written School profile */}
        <div className="space-y-6">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
            Sejarah & Visi Misi
          </h2>
          
          <p className="text-slate-600 dark:text-gray-350 text-xs sm:text-sm leading-relaxed">
            {schoolSettings.about_us}
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="bg-white dark:bg-gray-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center">
              <Calendar className="w-5 h-5 text-amber-500 mr-3 shrink-0" />
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Tahun Berdiri</span>
                <span className="text-sm font-extrabold text-blue-900 dark:text-white mt-0.5 block font-mono">1957</span>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center">
              <MapPin className="w-5 h-5 text-amber-500 mr-3 shrink-0" />
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Status</span>
                <span className="text-sm font-extrabold text-blue-900 dark:text-white mt-0.5 block font-mono">Terakreditasi A</span>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* Core Values values Section */}
      <section className="bg-blue-900 text-white p-8 sm:p-10 rounded-2xl shadow-sm space-y-8 border-b-4 border-amber-500">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-display font-black text-2xl tracking-tight uppercase">Karakter Utama Siswa</h2>
          <p className="text-[10px] text-amber-400 uppercase tracking-widest font-bold">Nilai luhur yang ditanamkan dalam sanubari setiap pelajar SMAN 1 Teluk Kuantan.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, idx) => (
            <div 
              key={idx} 
              className="bg-white/5 border border-white/10 p-5 rounded-lg flex flex-col justify-between hover:bg-white/10 transition-colors"
            >
              <div>
                <span className="text-amber-400 font-display font-black text-3xl font-mono">0{idx + 1}</span>
                <h4 className="font-display font-bold text-sm uppercase tracking-wider mt-2">{v.label}</h4>
              </div>
              <p className="text-xs text-slate-200 mt-2 leading-relaxed">
                {v.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Strategic Achievements list */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
            Keunggulan & Prestasi
          </h2>
          <p className="text-xs text-slate-500 mt-1">Mengapa SMAN 1 Teluk Kuantan menjadi sekolah unggulan pilihan utama masyarakat.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {achievements.map((ac, idx) => {
            const Icon = ac.icon;
            return (
              <div 
                key={idx} 
                className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm flex items-start space-x-4 shrink-0"
              >
                <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/45 text-blue-900 dark:text-blue-400 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-white leading-snug">{ac.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-1.5 leading-relaxed">{ac.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
