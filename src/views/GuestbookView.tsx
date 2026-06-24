/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, 
  Building, 
  Phone, 
  FileText, 
  Users, 
  Camera, 
  PenTool, 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  QrCode,
  Calendar,
  Clock
} from 'lucide-react';
import { Guestbook } from '../types';
import WebcamCapture from '../components/WebcamCapture';
import SignaturePad from '../components/SignaturePad';

interface GuestbookViewProps {
  guests: Guestbook[];
  onSubmitGuest: (guestData: Omit<Guestbook, 'id' | 'guest_number' | 'created_at'>) => Promise<Guestbook | null>;
}

type Step = 'details' | 'selfie' | 'signature' | 'success';

export default function GuestbookView({
  guests,
  onSubmitGuest
}: GuestbookViewProps) {
  
  // Step navigation state
  const [currentStep, setCurrentStep] = useState<Step>('details');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [newGuestReceipt, setNewGuestReceipt] = useState<Guestbook | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    institution: '',
    phone: '',
    purpose: '',
    target_person: '',
    target_teacher: '',
    photo_url: '',
    signature_url: ''
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Validate Step 1 (details)
  const validateDetails = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Nama lengkap wajib diisi.';
    if (!formData.phone.trim()) errors.phone = 'Nomor HP wajib diisi.';
    if (!formData.purpose.trim()) errors.purpose = 'Keperluan kunjungan wajib diisi.';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextToSelfie = () => {
    if (validateDetails()) {
      setCurrentStep('selfie');
    }
  };

  const handleNextToSignature = () => {
    setCurrentStep('signature');
  };

  // Submit complete form
  const handleFinalSubmit = async () => {
    setSubmitting(true);
    try {
      const result = await onSubmitGuest(formData);
      if (result) {
        setNewGuestReceipt(result);
        setCurrentStep('success');
        
        // Reset form data for subsequent visits
        setFormData({
          name: '',
          institution: '',
          phone: '',
          purpose: '',
          target_person: '',
          target_teacher: '',
          photo_url: '',
          signature_url: ''
        });
      }
    } catch (err) {
      console.error('Kunjungan gagal disimpan:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Reset receipt and return to details step
  const handleResetGuestbook = () => {
    setNewGuestReceipt(null);
    setCurrentStep('details');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* LEFT COLUMN: Main Stepper Wizard */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Header Title */}
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-blue-900 dark:text-blue-400 tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-6 bg-blue-900 dark:bg-amber-500 rounded-full shrink-0"></span>
            Registrasi Buku Tamu Digital
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Silakan lengkapi formulir registrasi kunjungan untuk pencatatan keamanan dan ketertiban sekolah.
          </p>
        </div>

        {/* Dynamic Multi-Step indicators (Active states) */}
        {currentStep !== 'success' && (
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-4">
            
            <div className={`flex items-center space-x-2 text-xs sm:text-sm font-bold uppercase tracking-wider ${currentStep === 'details' ? 'text-blue-900 dark:text-blue-400' : 'text-slate-400'}`}>
              <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs border ${currentStep === 'details' ? 'bg-blue-100 border-blue-900 text-blue-950 dark:bg-blue-950/45 dark:border-blue-400 font-bold' : 'border-slate-200'}`}>1</span>
              <span>Biodata</span>
            </div>
            
            <ChevronRight className="w-4 h-4 text-slate-300" />
            
            <div className={`flex items-center space-x-2 text-xs sm:text-sm font-bold uppercase tracking-wider ${currentStep === 'selfie' ? 'text-blue-900 dark:text-blue-400' : 'text-slate-400'}`}>
              <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs border ${currentStep === 'selfie' ? 'bg-blue-100 border-blue-900 text-blue-950 dark:bg-blue-950/45 dark:border-blue-400 font-bold' : 'border-slate-200'}`}>2</span>
              <span>Foto Selfie</span>
            </div>
            
            <ChevronRight className="w-4 h-4 text-slate-300" />
            
            <div className={`flex items-center space-x-2 text-xs sm:text-sm font-bold uppercase tracking-wider ${currentStep === 'signature' ? 'text-blue-900 dark:text-blue-400' : 'text-slate-400'}`}>
              <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs border ${currentStep === 'signature' ? 'bg-blue-100 border-blue-900 text-blue-950 dark:bg-blue-950/45 dark:border-blue-400 font-bold' : 'border-slate-200'}`}>3</span>
              <span>Tanda Tangan</span>
            </div>

          </div>
        )}

        {/* Wizard Form Panels */}
        <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-slate-850 rounded-xl p-6 sm:p-8 shadow-sm">
          
          {/* STEP 1: Details */}
          {currentStep === 'details' && (
            <div className="space-y-5" id="guestbook-step-details">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-800 dark:text-white flex items-center space-x-2">
                <Users className="w-4 h-4 text-amber-500" />
                <span>Biodata Pengunjung</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                    <User className="w-3.5 h-3.5 mr-1.5 text-blue-900 dark:text-blue-400" />
                    <span>Nama Lengkap *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Rahmat Apriono"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-950 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900 focus:border-blue-900"
                    id="guest-form-name"
                  />
                  {formErrors.name && <p className="text-[10px] font-bold text-red-500">{formErrors.name}</p>}
                </div>

                {/* Institution */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                    <Building className="w-3.5 h-3.5 mr-1.5 text-blue-900 dark:text-blue-400" />
                    <span>Instansi / Hubungan</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Dinas Pendidikan / Wali Siswa"
                    value={formData.institution}
                    onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-950 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900 focus:border-blue-900"
                    id="guest-form-institution"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                    <Phone className="w-3.5 h-3.5 mr-1.5 text-blue-900 dark:text-blue-400" />
                    <span>Nomor HP (WhatsApp) *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 0812345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-950 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900 focus:border-blue-900"
                    id="guest-form-phone"
                  />
                  {formErrors.phone && <p className="text-[10px] font-bold text-red-500">{formErrors.phone}</p>}
                </div>

                {/* Target Person */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                    <User className="w-3.5 h-3.5 mr-1.5 text-blue-900 dark:text-blue-400" />
                    <span>Tujuan Bertemu (Jabatan)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Kepala Sekolah / Humas"
                    value={formData.target_person}
                    onChange={(e) => setFormData({ ...formData, target_person: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-950 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900 focus:border-blue-900"
                    id="guest-form-target-person"
                  />
                </div>

              </div>

              {/* Target Teacher */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                  <User className="w-3.5 h-3.5 mr-1.5 text-blue-900 dark:text-blue-400" />
                  <span>Nama Guru/Staf yang dituju (jika ada spesifik)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pak Rahmat Apriono, S.Pd"
                  value={formData.target_teacher}
                  onChange={(e) => setFormData({ ...formData, target_teacher: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-950 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900 focus:border-blue-900"
                  id="guest-form-target-teacher"
                />
              </div>

              {/* Purpose */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                  <FileText className="w-3.5 h-3.5 mr-1.5 text-blue-900 dark:text-blue-400" />
                  <span>Keperluan Kunjungan *</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Koordinasi teknis pelaksanaan program P5 kelas X..."
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gray-950 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-900 focus:border-blue-900 resize-none"
                  id="guest-form-purpose"
                />
                {formErrors.purpose && <p className="text-[10px] font-bold text-red-500">{formErrors.purpose}</p>}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextToSelfie}
                  className="flex items-center space-x-1.5 py-2.5 px-5 rounded bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow transition-all"
                  id="guest-btn-next-selfie"
                >
                  <span>Lanjutkan ke Foto Selfie</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Selfie Upload */}
          {currentStep === 'selfie' && (
            <div className="space-y-5" id="guestbook-step-selfie">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-800 dark:text-white flex items-center space-x-2">
                <Camera className="w-4 h-4 text-amber-500" />
                <span>Foto Selfie Pengunjung</span>
              </h2>
              
              <p className="text-xs text-slate-500 leading-relaxed">
                Ambil foto selfie menggunakan kamera perangkat Anda sebagai bukti kunjungan fisik.
              </p>

              <WebcamCapture
                savedImage={formData.photo_url}
                onCapture={(base64) => setFormData({ ...formData, photo_url: base64 })}
              />

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep('details')}
                  className="flex items-center space-x-1 py-1.5 px-3 rounded border border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wider"
                  id="guest-back-details"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextToSignature}
                  className="flex items-center space-x-1.5 py-2.5 px-5 rounded bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all"
                  id="guest-btn-next-sig"
                >
                  <span>Lanjutkan ke Tanda Tangan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Signature Drawing */}
          {currentStep === 'signature' && (
            <div className="space-y-5" id="guestbook-step-signature">
              <h2 className="font-display font-bold text-sm uppercase tracking-wider text-slate-800 dark:text-white flex items-center space-x-2">
                <PenTool className="w-4 h-4 text-amber-500" />
                <span>Bubuhkan Tanda Tangan Digital</span>
              </h2>

              <p className="text-xs text-slate-500 leading-relaxed">
                Tanda tangan pada kotak di bawah ini sebagai legalitas dokumen buku tamu elektronik Anda.
              </p>

              <SignaturePad
                savedSignature={formData.signature_url}
                onSave={(base64) => setFormData({ ...formData, signature_url: base64 })}
              />

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep('selfie')}
                  className="flex items-center space-x-1 py-1.5 px-3 rounded border border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wider"
                  id="guest-back-selfie"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  disabled={submitting}
                  className="flex items-center space-x-1.5 py-2.5 px-5 rounded bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-blue-950 font-bold text-xs uppercase tracking-wider shadow-sm transition-all"
                  id="guest-btn-submit"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Kunjungan'}
                  <CheckCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Success receipt page */}
          {currentStep === 'success' && newGuestReceipt && (
            <div className="space-y-6 text-center" id="guestbook-step-success">
              
              {/* Success Ring Icon */}
              <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <h2 className="font-display font-black text-xl text-gray-900 dark:text-white">
                  Registrasi Tamu Berhasil!
                </h2>
                <p className="text-xs text-gray-500 mt-1">Sistem buku tamu elektronik SMAN 1 Teluk Kuantan mencatat nomor registrasi Anda.</p>
              </div>

              {/* Interactive Guest Ticket Card Printout */}
              <div className="max-w-md mx-auto bg-blue-900 text-white p-6 rounded-xl shadow-md relative overflow-hidden border-b-4 border-amber-500 text-left space-y-4">
                
                {/* School title card header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display font-extrabold text-xs tracking-tight uppercase text-amber-400">
                      Kartu Pengunjung Digital
                    </h3>
                    <span className="text-[10px] text-gray-300 block">SMAN 1 Teluk Kuantan</span>
                  </div>
                  <QrCode className="w-6 h-6 text-amber-400 animate-pulse" />
                </div>

                {/* Visitation details row */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase font-bold">Nomor Tamu</span>
                    <span className="font-mono font-bold text-amber-400 text-sm mt-0.5 block">{newGuestReceipt.guest_number}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase font-bold">Nama Tamu</span>
                    <span className="font-bold text-white mt-0.5 block truncate">{newGuestReceipt.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase font-bold">Instansi</span>
                    <span className="text-gray-300 mt-0.5 block truncate">{newGuestReceipt.institution}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase font-bold">Tujuan</span>
                    <span className="text-gray-300 mt-0.5 block truncate">{newGuestReceipt.target_person}</span>
                  </div>
                </div>

                {/* QR Code Graphic Box */}
                <div className="pt-3 flex justify-center border-t border-white/10">
                  <div className="bg-white p-2.5 rounded-2xl shadow-inner inline-block">
                    {/* Inline custom vector SVG representing actual visit unique QR Code */}
                    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="100" height="100" rx="10" fill="white" />
                      {/* Top Left Finder pattern */}
                      <rect x="8" y="8" width="22" height="22" fill="%230F52BA" />
                      <rect x="13" y="13" width="12" height="12" fill="white" />
                      <rect x="16" y="16" width="6" height="6" fill="%230F52BA" />
                      {/* Top Right Finder pattern */}
                      <rect x="70" y="8" width="22" height="22" fill="%230F52BA" />
                      <rect x="75" y="13" width="12" height="12" fill="white" />
                      <rect x="78" y="16" width="6" height="6" fill="%230F52BA" />
                      {/* Bottom Left Finder pattern */}
                      <rect x="8" y="70" width="22" height="22" fill="%230F52BA" />
                      <rect x="13" y="75" width="12" height="12" fill="white" />
                      <rect x="16" y="78" width="6" height="6" fill="%230F52BA" />
                      {/* Scattered Data Bits pattern representation */}
                      <rect x="36" y="10" width="6" height="6" fill="%230F52BA" />
                      <rect x="44" y="18" width="10" height="4" fill="%230F52BA" />
                      <rect x="56" y="12" width="6" height="8" fill="%23D4AF37" />
                      <rect x="38" y="30" width="16" height="6" fill="%230F52BA" />
                      <rect x="12" y="38" width="8" height="8" fill="%23D4AF37" />
                      <rect x="22" y="44" width="6" height="12" fill="%230F52BA" />
                      <rect x="34" y="48" width="18" height="6" fill="%230F52BA" />
                      <rect x="62" y="38" width="12" height="16" fill="%230F52BA" />
                      <rect x="78" y="36" width="10" height="10" fill="%23D4AF37" />
                      <rect x="76" y="52" width="14" height="6" fill="%230F52BA" />
                      <rect x="42" y="62" width="16" height="12" fill="%23D4AF37" />
                      <rect x="16" y="62" width="6" height="4" fill="%230F52BA" />
                      <rect x="36" y="80" width="18" height="8" fill="%230F52BA" />
                      <rect x="62" y="72" width="8" height="16" fill="%230F52BA" />
                      <rect x="74" y="76" width="14" height="14" fill="%230F52BA" />
                    </svg>
                  </div>
                </div>

                <div className="text-center text-[10px] text-gray-400">
                  Tunjukkan QR Code ini pada layar resepsionis sekolah.
                </div>

              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetGuestbook}
                  className="py-3 px-6 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-sm shadow-md transition-colors"
                  id="reset-guestbook-flow-btn"
                >
                  Registrasi Tamu Baru
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* RIGHT COLUMN: Recent visitation Log history list */}
      <div className="space-y-6">
        
        <div className="bg-white dark:bg-gray-900 border-l-4 border-blue-900 border-y border-r border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-4">
          
          <h3 className="font-display font-extrabold text-xs text-blue-900 dark:text-amber-400 uppercase tracking-wider flex items-center">
            <BookOpen className="w-4 h-4 text-blue-900 dark:text-blue-400 mr-2" />
            <span>Riwayat Kunjungan Tamu</span>
          </h3>

          <div className="divide-y divide-gray-100 dark:divide-gray-850 max-h-[500px] overflow-y-auto pr-2 space-y-3 pt-1">
            {guests.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">Belum ada riwayat kunjungan tercatat hari ini.</p>
            ) : (
              guests.map((guest) => {
                const dateObj = new Date(guest.created_at);
                const formatTime = dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                const formatDate = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

                return (
                  <div key={guest.id} className="pt-3 pb-2 first:pt-0 flex items-start space-x-3 text-xs">
                    {/* Selfie placeholder image or user circle */}
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 flex-shrink-0 flex items-center justify-center text-blue-900 font-bold">
                      {guest.photo_url ? (
                        <img 
                          src={guest.photo_url} 
                          alt={guest.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span>{guest.name.substring(0, 2).toUpperCase()}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-gray-800 dark:text-white truncate">
                          {guest.name}
                        </h4>
                        <span className="text-[9px] font-semibold text-amber-500 font-mono">
                          #{guest.guest_number.split('/')[0]}
                        </span>
                      </div>
                      
                      <span className="text-[10px] text-gray-400 block truncate font-medium mt-0.5">
                        {guest.institution}
                      </span>
                      
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 mt-1 font-medium bg-gray-50 dark:bg-gray-950 p-1.5 rounded">
                        "{guest.purpose}"
                      </p>

                      <div className="flex items-center space-x-3 text-[9px] text-gray-400/80 mt-1.5 font-bold">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-0.5 text-amber-500" />
                          {formatDate}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-0.5 text-amber-500" />
                          {formatTime} WIB
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
