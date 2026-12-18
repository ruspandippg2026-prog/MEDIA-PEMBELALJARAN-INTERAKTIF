import React, { useState, useRef } from 'react';
import { useCurriculum } from '../context/CurriculumContext';
import { SectionId } from '../types/curriculum';
import { audioSynth } from '../utils/audioSynth';

interface UploadModulPanelProps {
  onNavigate?: (section: SectionId) => void;
  onSuccessDone?: () => void;
}

export const UploadModulPanel: React.FC<UploadModulPanelProps> = ({
  onNavigate,
  onSuccessDone,
}) => {
  const { curriculum, applyCustomCurriculum, resetToDefaultCurriculum } = useCurriculum();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const handleFileChoose = (file: File | null) => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!file) return;

    const nameLower = file.name.toLowerCase();
    const validExt =
      nameLower.endsWith('.pdf') ||
      nameLower.endsWith('.docx') ||
      nameLower.endsWith('.doc') ||
      nameLower.endsWith('.txt') ||
      nameLower.endsWith('.md');

    if (!validExt) {
      audioSynth.playWrong();
      setErrorMsg('Format file tidak didukung. Harap pilih file Word (.docx) atau PDF (.pdf).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      audioSynth.playWrong();
      setErrorMsg('Ukuran file terlalu besar. Maksimal 15 MB.');
      return;
    }

    audioSynth.playClick();
    setSelectedFile(file);
  };

  const [uploadStep, setUploadStep] = useState<number>(0);

  const handleUploadAndGenerate = async () => {
    if (!selectedFile) {
      audioSynth.playWrong();
      setErrorMsg('Silakan pilih file Modul Ajar (Word atau PDF) terlebih dahulu.');
      return;
    }

    setUploading(true);
    setUploadStep(1);
    setErrorMsg('');
    setSuccessMsg('');
    audioSynth.playClick();

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 65000);

    const stepTimer = window.setTimeout(() => {
      setUploadStep(2);
    }, 1500);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await fetch('/api/modul/parse', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      window.clearTimeout(stepTimer);

      const data = await res.json();
      if (!res.ok || !data?.curriculum) {
        throw new Error(data?.error || 'Gagal memproses modul ajar.');
      }

      setUploadStep(3);
      applyCustomCurriculum(data.curriculum);
      audioSynth.playCelebrate();
      setSuccessMsg(
        `Modul "${data.curriculum.meta.topicTitle}" berhasil diproses dan diterapkan! Seluruh tujuan pembelajaran, materi, simulasi, kuis, games, kesimpulan, dan refleksi otomatis diperbarui.`
      );
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: unknown) {
      window.clearTimeout(timeoutId);
      window.clearTimeout(stepTimer);
      audioSynth.playWrong();
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg('Waktu pemrosesan melebihi batas. Silakan klik "Coba Proses Lagi" untuk memproses ulang.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memproses file Modul Ajar.'
        );
      }
    } finally {
      setUploading(false);
      setUploadStep(0);
    }
  };

  const totalQuizCount =
    curriculum.quizBank.mudah.length +
    curriculum.quizBank.sedang.length +
    curriculum.quizBank.sulit.length;

  return (
    <div className="space-y-5">
      {/* Active Module Status Banner */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          curriculum.isCustom
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
            : 'bg-slate-50 border-slate-200 text-slate-800'
        }`}
      >
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {curriculum.isCustom ? 'Modul Ajar Kustom Aktif' : 'Modul Bawaan Aktif'}
          </div>
          <div className="font-bold text-base sm:text-lg text-slate-900">
            {curriculum.meta.topicTitle}
          </div>
          <p className="text-xs text-slate-600">
            {curriculum.meta.subject} · {curriculum.meta.gradeLevel}
            {curriculum.meta.sourceFileName ? ` · Sumber: ${curriculum.meta.sourceFileName}` : ''}
          </p>
        </div>

        {curriculum.isCustom && (
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              resetToDefaultCurriculum();
              setSuccessMsg('Materi dikembalikan ke modul bawaan (Sabar dalam Menghadapi Ujian dan Cobaan).');
            }}
            className="bouncy-btn px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <i className="fa-solid fa-rotate-left"></i>
            <span>Reset ke Materi Bawaan</span>
          </button>
        )}
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0] || null;
          handleFileChoose(dropped);
        }}
        className={`rounded-3xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
          dragOver
            ? 'border-emerald-500 bg-emerald-50/70'
            : selectedFile
            ? 'border-emerald-400 bg-emerald-50/40'
            : 'border-slate-300 bg-slate-50/60 hover:border-emerald-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.doc,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => handleFileChoose(e.target.files?.[0] || null)}
          className="hidden"
          id="modul-ajar-file-input"
        />

        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl mb-3">
          <i className={`fa-solid ${uploading ? 'fa-spinner fa-spin' : 'fa-file-arrow-up'}`}></i>
        </div>

        <h3 className="font-bold text-lg text-slate-900">
          Unggah Modul Ajar (Word `.doc` / `.docx` atau `.pdf`)
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-1 leading-relaxed">
          Setelah diunggah, sistem otomatis menyusun ulang <strong>Tujuan Pembelajaran</strong>, <strong>Pertanyaan Pemantik</strong>, <strong>4 Tab Materi</strong>, <strong>Simulasi Kasus</strong>, <strong>Kuis 3 Level</strong>, <strong>Games</strong>, <strong>Kesimpulan</strong>, dan <strong>Refleksi</strong> sesuai isi modul Anda.
        </p>

        {selectedFile && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-emerald-300 text-xs font-bold text-emerald-950 shadow-xs">
            <i className="fa-solid fa-file-circle-check text-emerald-600 text-base"></i>
            <span>{selectedFile.name}</span>
            <span className="text-slate-400">
              ({(selectedFile.size / 1024).toFixed(0)} KB)
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="ml-2 text-slate-400 hover:text-rose-600 cursor-pointer"
              title="Batalkan pilihan berkas"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <label
            htmlFor="modul-ajar-file-input"
            className="bouncy-btn px-5 py-3 rounded-2xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <i className="fa-solid fa-folder-open text-emerald-600"></i>
            <span>{selectedFile ? 'Pilih File Lain' : 'Pilih File Word / PDF'}</span>
          </label>

          {selectedFile && (
            <button
              type="button"
              disabled={uploading}
              onClick={handleUploadAndGenerate}
              className="bouncy-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2.5 cursor-pointer shadow-md shadow-emerald-600/25 disabled:opacity-60"
            >
              <i className={`fa-solid ${uploading ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`}></i>
              <span>{uploading ? 'Sedang Memproses Cepat...' : 'Proses & Terapkan Otomatis'}</span>
            </button>
          )}
        </div>
      </div>

      {uploading && (
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 space-y-3">
          <div className="flex items-center gap-3 text-sm text-sky-950 font-bold">
            <i className="fa-solid fa-circle-notch fa-spin text-sky-600 text-base"></i>
            <span>Memproses Modul Ajar Secara Cepat...</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
              uploadStep >= 1 ? 'bg-white border-sky-300 text-sky-950 font-semibold' : 'bg-sky-50/50 border-sky-100 text-sky-700 opacity-70'
            }`}>
              <i className={`fa-solid ${uploadStep >= 2 ? 'fa-check text-emerald-600' : 'fa-file-lines text-sky-600'}`}></i>
              <span>1. Ekstraksi teks berkas</span>
            </div>
            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
              uploadStep >= 2 ? 'bg-white border-sky-300 text-sky-950 font-semibold' : 'bg-sky-50/50 border-sky-100 text-sky-700 opacity-70'
            }`}>
              <i className={`fa-solid ${uploadStep >= 3 ? 'fa-check text-emerald-600' : 'fa-wand-magic-sparkles text-sky-600'}`}></i>
              <span>2. Penataan materi & kuis AI</span>
            </div>
            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
              uploadStep >= 3 ? 'bg-white border-sky-300 text-sky-950 font-semibold' : 'bg-sky-50/50 border-sky-100 text-sky-700 opacity-70'
            }`}>
              <i className="fa-solid fa-arrows-rotate text-sky-600"></i>
              <span>3. Penerapan ke aplikasi</span>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-rose-900">
          <div className="flex items-start gap-3">
            <i className="fa-solid fa-triangle-exclamation text-rose-600 mt-0.5 shrink-0"></i>
            <p className="font-semibold">{errorMsg}</p>
          </div>
          {selectedFile && !uploading && (
            <button
              type="button"
              onClick={handleUploadAndGenerate}
              className="bouncy-btn px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <i className="fa-solid fa-rotate-right"></i>
              <span>Coba Proses Lagi</span>
            </button>
          )}
        </div>
      )}

      {successMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-5 space-y-4">
          <div className="flex items-start gap-3 text-emerald-950">
            <i className="fa-solid fa-circle-check text-emerald-600 text-lg mt-0.5 shrink-0"></i>
            <div>
              <p className="font-bold text-sm sm:text-base">{successMsg}</p>
              <p className="text-xs text-emerald-800 mt-1">
                Ringkasan konten aktif: {curriculum.tujuan.length} Tujuan · {curriculum.pemantik.length} Pemantik · 4 Tab Materi · {curriculum.simulasi.length} Simulasi · {totalQuizCount} Soal Kuis · {curriculum.games.sortItems.length + curriculum.games.memoryPairs.length} Item Games.
              </p>
            </div>
          </div>

          {onNavigate && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  onSuccessDone?.();
                  onNavigate('home');
                }}
                className="bouncy-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <i className="fa-solid fa-house"></i>
                <span>Lihat Beranda Materi Baru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  onSuccessDone?.();
                  onNavigate('tujuan');
                }}
                className="bouncy-btn px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <i className="fa-solid fa-bullseye"></i>
                <span>Buka Tujuan Pembelajaran</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  onSuccessDone?.();
                  onNavigate('materi');
                }}
                className="bouncy-btn px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <i className="fa-solid fa-book-open"></i>
                <span>Buka Materi Interaktif</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
