import React, { useState, useMemo, useEffect } from 'react';
import {
  SectionId,
  APPS_SCRIPT_CODE,
  INITIAL_REFLECTIONS,
  ReflectionNote,
} from '../data/learningData';
import { useCurriculum } from '../context/CurriculumContext';
import { UploadModulPanel } from './UploadModulPanel';
import { SignatureStampManager } from './SignatureStampManager';
import {
  CERT_ASSETS_UPDATED_EVENT,
  loadCertAssets,
} from '../utils/certAssetsStorage';
import { audioSynth } from '../utils/audioSynth';

export const TEACHER_CONFIG_STORAGE_KEY = 'pai_xii_teacher_config_v1';
const STORAGE_NOTES_KEY = 'pai_xii_sabar_reflections_v1';
export const STORAGE_GAS_URL_KEY = 'pai_xii_sabar_gas_url_v1';
export const STORAGE_SHEET_URL_KEY = 'pai_xii_sabar_sheet_url_v1';
const STORAGE_BASE_URL_KEY = 'pai_xii_sabar_base_url_v1';
const STORAGE_URL_MODE_KEY = 'pai_xii_sabar_url_mode_v1';
export const PERMANENT_SHARED_BASE_URL = 'https://ais-pre-q35az6afkugahb75nwm72q-21612181065.asia-east1.run.app/';

export interface TeacherCertConfig {
  defaultClass: string;
  defaultCertNo: string;
  principalName: string;
}

export function loadTeacherCertConfig(): TeacherCertConfig {
  try {
    const raw = localStorage.getItem(TEACHER_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        defaultClass: parsed.defaultClass || 'XII · SMAN 2 Kuala Mandor B',
        defaultCertNo: parsed.defaultCertNo || '421.3/001/PAI-XII/SMAN2-KMB/2026',
        principalName: parsed.principalName || '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    defaultClass: 'XII · SMAN 2 Kuala Mandor B',
    defaultCertNo: '421.3/001/PAI-XII/SMAN2-KMB/2026',
    principalName: '',
  };
}

export function getCombinedUrlParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  const merged = new URLSearchParams(window.location.search);
  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash) {
    if (rawHash === 'guru') {
      merged.set('mode', 'guru');
    } else if (rawHash.startsWith('guru&')) {
      merged.set('mode', 'guru');
      const rest = new URLSearchParams(rawHash.slice(5));
      rest.forEach((value, key) => {
        if (!merged.has(key)) merged.set(key, value);
      });
    } else {
      const hashQuery = rawHash.startsWith('?') ? rawHash.slice(1) : rawHash;
      const hashParams = new URLSearchParams(hashQuery);
      hashParams.forEach((value, key) => {
        if (!merged.has(key)) merged.set(key, value);
      });
    }
  }
  return merged;
}

export function hydrateConfigFromUrlParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = getCombinedUrlParams();
    const kelas = params.get('kelas');
    const no = params.get('no');
    const kepsek = params.get('kepsek');
    const gas = params.get('gas');
    const sheet = params.get('sheet');

    if (kelas || no || kepsek) {
      const existing = loadTeacherCertConfig();
      localStorage.setItem(
        TEACHER_CONFIG_STORAGE_KEY,
        JSON.stringify({
          defaultClass: kelas || existing.defaultClass,
          defaultCertNo: no || existing.defaultCertNo,
          principalName: kepsek !== null ? kepsek : existing.principalName,
        })
      );
    }
    if (gas && /^https?:\/\/.+/.test(gas.trim())) {
      localStorage.setItem(STORAGE_GAS_URL_KEY, gas.trim());
    }
    if (sheet && /^https?:\/\/.+/.test(sheet.trim())) {
      localStorage.setItem(STORAGE_SHEET_URL_KEY, sheet.trim());
    }
  } catch {
    // ignore storage errors
  }
}

export function normalizeBaseAppUrl(rawUrl: string): string {
  const clean = rawUrl.trim().split('#')[0].split('?')[0].replace(/\/guru\/?$/i, '/');
  return clean.endsWith('/') ? clean : `${clean}/`;
}

interface TeacherPortalProps {
  onNavigate: (section: SectionId) => void;
}

type TeacherTab = 'links' | 'upload' | 'ttd' | 'kunci' | 'spreadsheet';
type QuizLvl = 'mudah' | 'sedang' | 'sulit';
type UrlMode = 'auto' | 'shared' | 'custom';

export const TeacherPortal: React.FC<TeacherPortalProps> = ({ onNavigate }) => {
  const { curriculum } = useCurriculum();
  const [activeTab, setActiveTab] = useState<TeacherTab>('links');
  const [quizLvl, setQuizLvl] = useState<QuizLvl>('mudah');
  const [certAssetId, setCertAssetId] = useState<string>(() => loadCertAssets().assetId || '');

  useEffect(() => {
    const syncAssets = () => setCertAssetId(loadCertAssets().assetId || '');
    window.addEventListener(CERT_ASSETS_UPDATED_EVENT, syncAssets);
    return () => window.removeEventListener(CERT_ASSETS_UPDATED_EVENT, syncAssets);
  }, []);

  const urlParams = useMemo(() => getCombinedUrlParams(), []);
  const initialCfg = useMemo(() => {
    const saved = loadTeacherCertConfig();
    return {
      defaultClass: urlParams.get('kelas') || saved.defaultClass,
      defaultCertNo: urlParams.get('no') || saved.defaultCertNo,
      principalName: urlParams.get('kepsek') ?? saved.principalName,
    };
  }, [urlParams]);

  const [defaultClass, setDefaultClass] = useState<string>(initialCfg.defaultClass);
  const [defaultCertNo, setDefaultCertNo] = useState<string>(initialCfg.defaultCertNo);
  const [principalName, setPrincipalName] = useState<string>(initialCfg.principalName);
  const [targetMenu, setTargetMenu] = useState<SectionId>('home');
  const [configSaved, setConfigSaved] = useState<boolean>(false);

  const detectedUrl = useMemo(() => {
    if (typeof window === 'undefined') return PERMANENT_SHARED_BASE_URL;
    return normalizeBaseAppUrl(`${window.location.origin}${window.location.pathname}`);
  }, []);

  const [urlMode, setUrlMode] = useState<UrlMode>(() => {
    try {
      const savedMode = localStorage.getItem(STORAGE_URL_MODE_KEY) as UrlMode | null;
      if (savedMode === 'auto' || savedMode === 'shared' || savedMode === 'custom') return savedMode;
    } catch {
      // ignore
    }
    return 'auto';
  });

  const [customBaseUrl, setCustomBaseUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_BASE_URL_KEY) || '';
    } catch {
      return '';
    }
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [gasUrl, setGasUrl] = useState<string>(() => {
    const fromParam = urlParams.get('gas');
    if (fromParam && /^https?:\/\/.+/.test(fromParam.trim())) return fromParam.trim();
    try {
      return localStorage.getItem(STORAGE_GAS_URL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [sheetUrl, setSheetUrl] = useState<string>(() => {
    const fromParam = urlParams.get('sheet');
    if (fromParam && /^https?:\/\/.+/.test(fromParam.trim())) return fromParam.trim();
    try {
      return localStorage.getItem(STORAGE_SHEET_URL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [sheetSavedMsg, setSheetSavedMsg] = useState<string>('');

  const activeBaseUrl = useMemo(() => {
    if (urlMode === 'shared') return PERMANENT_SHARED_BASE_URL;
    if (urlMode === 'custom' && customBaseUrl.trim()) {
      return normalizeBaseAppUrl(customBaseUrl);
    }
    return detectedUrl;
  }, [urlMode, customBaseUrl, detectedUrl]);

  const isDevPreviewHost = activeBaseUrl.includes('ais-dev-');

  const teacherLink = `${activeBaseUrl}?mode=guru`;

  const teacherPermanentConfigLink = useMemo(() => {
    const params = new URLSearchParams();
    params.set('mode', 'guru');
    if (curriculum.isCustom && curriculum.moduleId) {
      params.set('modul', curriculum.moduleId);
    }
    if (certAssetId) {
      params.set('cert', certAssetId);
    }
    if (defaultClass.trim() && defaultClass.trim() !== 'XII · SMAN 2 Kuala Mandor B') {
      params.set('kelas', defaultClass.trim());
    }
    if (defaultCertNo.trim() && defaultCertNo.trim() !== '421.3/001/PAI-XII/SMAN2-KMB/2026') {
      params.set('no', defaultCertNo.trim());
    }
    if (principalName.trim()) {
      params.set('kepsek', principalName.trim());
    }
    if (gasUrl.trim()) {
      params.set('gas', gasUrl.trim());
    }
    if (sheetUrl.trim()) {
      params.set('sheet', sheetUrl.trim());
    }
    return `${activeBaseUrl}?${params.toString()}`;
  }, [activeBaseUrl, defaultClass, defaultCertNo, principalName, gasUrl, sheetUrl, curriculum.isCustom, curriculum.moduleId, certAssetId]);

  const studentLink = useMemo(() => {
    const params = new URLSearchParams();
    if (curriculum.isCustom && curriculum.moduleId) {
      params.set('modul', curriculum.moduleId);
    }
    if (certAssetId) {
      params.set('cert', certAssetId);
    }
    if (targetMenu !== 'home') params.set('menu', targetMenu);
    if (defaultClass.trim() && defaultClass.trim() !== 'XII · SMAN 2 Kuala Mandor B') {
      params.set('kelas', defaultClass.trim());
    }
    if (defaultCertNo.trim() && defaultCertNo.trim() !== '421.3/001/PAI-XII/SMAN2-KMB/2026') {
      params.set('no', defaultCertNo.trim());
    }
    if (principalName.trim()) {
      params.set('kepsek', principalName.trim());
    }
    if (gasUrl.trim()) {
      params.set('gas', gasUrl.trim());
    }
    const qs = params.toString();
    return qs ? `${activeBaseUrl}?${qs}` : activeBaseUrl;
  }, [activeBaseUrl, targetMenu, defaultClass, defaultCertNo, principalName, gasUrl, curriculum.isCustom, curriculum.moduleId, certAssetId]);

  const copyText = async (id: string, text: string) => {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    audioSynth.playCorrect();
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
  };

  const handleSelectUrlMode = (mode: UrlMode) => {
    audioSynth.playClick();
    setUrlMode(mode);
    try {
      localStorage.setItem(STORAGE_URL_MODE_KEY, mode);
    } catch {
      // ignore
    }
  };

  const handleSaveCertConfig = () => {
    audioSynth.playCorrect();
    try {
      localStorage.setItem(
        TEACHER_CONFIG_STORAGE_KEY,
        JSON.stringify({
          defaultClass: defaultClass.trim() || 'XII · SMAN 2 Kuala Mandor B',
          defaultCertNo: defaultCertNo.trim() || '421.3/001/PAI-XII/SMAN2-KMB/2026',
          principalName: principalName.trim(),
        })
      );
      localStorage.setItem(STORAGE_URL_MODE_KEY, urlMode);
      localStorage.setItem(STORAGE_BASE_URL_KEY, customBaseUrl.trim());
      setConfigSaved(true);
      setTimeout(() => setConfigSaved(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleSaveSheetAndGas = () => {
    audioSynth.playCorrect();
    try {
      localStorage.setItem(STORAGE_GAS_URL_KEY, gasUrl.trim());
      localStorage.setItem(STORAGE_SHEET_URL_KEY, sheetUrl.trim());
      setSheetSavedMsg('Tautan Spreadsheet & Apps Script berhasil disimpan.');
      setTimeout(() => setSheetSavedMsg(''), 2600);
    } catch {
      setSheetSavedMsg('Gagal menyimpan ke peramban.');
    }
  };

  const handleDownloadCsv = () => {
    audioSynth.playClick();
    let notes: ReflectionNote[] = INITIAL_REFLECTIONS;
    try {
      const saved = localStorage.getItem(STORAGE_NOTES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) notes = parsed;
      }
    } catch {
      // ignore
    }

    const escapeCsv = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = [
      ['Waktu', 'Nama Siswa', 'Perasaan / Kesan', 'Pesan Refleksi'].join(','),
      ...notes.map((n) => [escapeCsv(n.timestamp), escapeCsv(n.name), escapeCsv(n.feeling), escapeCsv(n.message)].join(',')),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rekap-refleksi-pai-xii-sabar.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalQuizCount =
    curriculum.quizBank.mudah.length +
    curriculum.quizBank.sedang.length +
    curriculum.quizBank.sulit.length;

  const menuDeepLinks: { id: SectionId; label: string; desc: string; icon: string }[] = [
    { id: 'tujuan', label: 'Tujuan Pembelajaran', desc: `${curriculum.tujuan.length} kompetensi & manfaat`, icon: 'fa-bullseye' },
    { id: 'pemantik', label: 'Pertanyaan Pemantik', desc: `Mindfulness & ${curriculum.pemantik.length} kartu balik`, icon: 'fa-lightbulb' },
    { id: 'materi', label: 'Materi Interaktif', desc: '4 tab materi lengkap', icon: 'fa-book-open' },
    { id: 'simulasi', label: 'Simulasi Kasus', desc: `${curriculum.simulasi.length} skenario kendali diri`, icon: 'fa-sliders' },
    { id: 'kuis', label: 'Kuis 3 Level + Sertifikat', desc: `${totalQuizCount} soal evaluasi & sertifikat`, icon: 'fa-trophy' },
    { id: 'games', label: 'Games Edukatif', desc: 'Sortir kategori & memory match', icon: 'fa-gamepad' },
    { id: 'kesimpulan', label: 'Kesimpulan & Komitmen', desc: 'Checklist kebaikan harian', icon: 'fa-check-double' },
    { id: 'refleksi', label: 'Papan Refleksi', desc: 'Sticky note kelas & Sheets', icon: 'fa-note-sticky' },
  ];

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Assalamu'alaikum anak-anak ${curriculum.meta.gradeLevel} ${curriculum.meta.schoolName}. Silakan buka Media Pembelajaran ${curriculum.meta.subject} (${curriculum.meta.topicTitle}) melalui tautan berikut:\n${studentLink}`
  )}`;

  const validSheetUrl = /^https?:\/\/.+/.test(sheetUrl.trim()) ? sheetUrl.trim() : '';
  const currentQuestions = curriculum.quizBank[quizLvl];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Top Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-sm font-bold text-emerald-700 mb-1">
              Portal Guru · {curriculum.meta.schoolName} · {curriculum.meta.teacherName}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Pusat Modul Ajar, Tautan, Kunci Jawaban & Pengaturan Guru
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNavigate('home');
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer self-start whitespace-nowrap"
          >
            <i className="fa-solid fa-chalkboard"></i>
            <span>Kembali ke Tampilan Siswa</span>
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-2xl">
          {[
            { id: 'links' as TeacherTab, label: 'Tautan Guru & Siswa', icon: 'fa-link' },
            { id: 'upload' as TeacherTab, label: 'Upload Modul Ajar', icon: 'fa-file-arrow-up' },
            { id: 'ttd' as TeacherTab, label: 'TTD & Stempel Sertifikat', icon: 'fa-signature' },
            { id: 'kunci' as TeacherTab, label: `Kunci Jawaban (${totalQuizCount} Soal)`, icon: 'fa-key' },
            { id: 'spreadsheet' as TeacherTab, label: 'Spreadsheet & Rekap', icon: 'fa-table' },
          ].map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  setActiveTab(t.id);
                }}
                className={`flex-1 min-w-[170px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  active ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <i className={`fa-solid ${t.icon}`}></i>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LINKS & CERTIFICATE DEFAULTS */}
        {activeTab === 'links' && (
          <div className="space-y-6">
            {/* Base URL Mode Selector */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base text-slate-900">Pilih Alamat Dasar Link Permanen</h2>
                  <p className="text-xs text-slate-600">
                    Agar link dapat disimpan selamanya dan dibuka di HP/laptop lain, pilih alamat publik setelah klik <strong>Share / Publish</strong> di AI Studio.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectUrlMode('shared')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    urlMode === 'shared'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    <i className="fa-solid fa-globe text-emerald-600"></i>
                    <span>Link Permanen Publik (Share)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Pakai URL publik <span className="font-mono">ais-pre-...</span> (aktif setelah Publish)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectUrlMode('auto')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    urlMode === 'auto'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    <i className="fa-solid fa-bolt text-amber-600"></i>
                    <span>Alamat Browser Saat Ini</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Langsung mengikuti alamat yang sedang Anda buka
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectUrlMode('custom')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    urlMode === 'custom'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    <i className="fa-solid fa-server text-sky-600"></i>
                    <span>Domain / Hosting Sendiri</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Masukkan URL Cloud Run / domain sekolah sendiri
                  </p>
                </button>
              </div>

              {urlMode === 'custom' && (
                <div className="pt-1">
                  <label htmlFor="t-base-url" className="block text-xs font-bold text-slate-700 mb-1">
                    Alamat Domain / Hosting Sendiri
                  </label>
                  <input
                    id="t-base-url"
                    type="url"
                    value={customBaseUrl}
                    onChange={(e) => setCustomBaseUrl(e.target.value)}
                    placeholder="https://pai-sman2kmb.sch.id/"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {isDevPreviewHost && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 flex items-start gap-2.5 text-xs text-amber-950">
                  <i className="fa-solid fa-triangle-exclamation text-amber-600 mt-0.5 shrink-0"></i>
                  <div className="space-y-1 leading-relaxed">
                    <p className="font-bold">Mengapa link `ais-dev-...` atau `ais-pre-...` error jika dibuka sekarang?</p>
                    <p>
                      Alamat pratinjau <span className="font-mono">ais-dev-...</span> hanya aktif di dalam panel pratinjau AI Studio, sedangkan alamat <span className="font-mono">ais-pre-...</span> baru aktif setelah Anda menekan tombol <strong>Share / Publish</strong> di pojok kanan atas AI Studio. Setelah di-Share, buka aplikasinya dari link publik tersebut lalu salin tautan permanen di bawah ini.
                    </p>
                  </div>
                </div>
              )}

              {urlMode === 'shared' && (
                <div className="rounded-xl bg-emerald-100/70 border border-emerald-300 p-3.5 flex items-start gap-2.5 text-xs text-emerald-950">
                  <i className="fa-solid fa-circle-info text-emerald-700 mt-0.5 shrink-0"></i>
                  <p className="leading-relaxed">
                    Pastikan Anda sudah menekan tombol <strong>Share / Publish</strong> di pojok kanan atas AI Studio terlebih dahulu agar alamat <span className="font-mono font-semibold">ais-pre-...</span> aktif (tidak 404) saat dibuka.
                  </p>
                </div>
              )}
            </div>

            {/* Two Main Shareable Links */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Teacher Link */}
              <div className="rounded-2xl bg-emerald-900 text-white p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
                      Akses Khusus Pendidik · Permanen
                    </div>
                    <h2 className="text-xl font-bold mt-0.5">Link Permanen Portal Guru</h2>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-emerald-800 border border-emerald-600 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-user-tie text-amber-300"></i>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  Tautan memakai parameter <span className="font-mono font-bold">?mode=guru</span> agar tetap aman melewati pemeriksaan keamanan AI Studio dan bebas 404. Gunakan <strong>Salin Link + Pengaturan</strong> agar nama kepala sekolah, nomor sertifikat, dan Spreadsheet tersimpan lintas perangkat.
                </p>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-emerald-200">Link Pendek Permanen (?mode=guru):</div>
                  <div className="rounded-xl bg-emerald-950/70 border border-emerald-700 p-3 text-xs font-mono text-emerald-100 break-all select-all">
                    {teacherLink}
                  </div>
                </div>

                {teacherPermanentConfigLink !== teacherLink && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-amber-200">
                      Link Permanen + Pengaturan Tersimpan (Kepsek, Sertifikat, Sheets):
                    </div>
                    <div className="rounded-xl bg-emerald-950/70 border border-amber-400/50 p-3 text-xs font-mono text-amber-100 break-all select-all">
                      {teacherPermanentConfigLink}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => copyText('teacher', teacherLink)}
                    className="bouncy-btn px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <i className={`fa-solid ${copiedId === 'teacher' ? 'fa-check' : 'fa-copy'}`}></i>
                    <span>{copiedId === 'teacher' ? 'Tersalin!' : 'Salin Link Guru'}</span>
                  </button>

                  {teacherPermanentConfigLink !== teacherLink && (
                    <button
                      type="button"
                      onClick={() => copyText('teacher-full', teacherPermanentConfigLink)}
                      className="bouncy-btn px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-500 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <i className={`fa-solid ${copiedId === 'teacher-full' ? 'fa-check' : 'fa-bookmark'}`}></i>
                      <span>{copiedId === 'teacher-full' ? 'Tersalin!' : 'Salin Link + Pengaturan'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Student Link */}
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-sky-700 uppercase tracking-wider">
                      Siap Dibagikan ke Kelas XII
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mt-0.5">Link Pembelajaran Siswa</h2>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-users"></i>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Bagikan tautan ini ke grup WhatsApp kelas atau Google Classroom. Pengaturan sertifikat & sinkronisasi Spreadsheet otomatis terbawa ke perangkat siswa.
                </p>
                <div className="rounded-xl bg-white border border-sky-200 p-3 text-xs font-mono text-slate-800 break-all select-all">
                  {studentLink}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => copyText('student', studentLink)}
                    className="bouncy-btn px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <i className={`fa-solid ${copiedId === 'student' ? 'fa-check' : 'fa-copy'}`}></i>
                    <span>{copiedId === 'student' ? 'Link Siswa Tersalin!' : 'Salin Link Siswa'}</span>
                  </button>

                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bouncy-btn px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2"
                  >
                    <i className="fa-brands fa-whatsapp text-base"></i>
                    <span>Kirim via WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Customize Shared Link & Certificate Defaults */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">
                    Pengaturan Default Sertifikat & Halaman Awal
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Sesuaikan isian bawaan sertifikat agar otomatis terisi saat siswa atau Anda membuka tautan.
                  </p>
                </div>
                {configSaved && (
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
                    <i className="fa-solid fa-circle-check"></i>
                    <span>Tersimpan!</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                <div>
                  <label htmlFor="t-kelas" className="block text-xs font-bold text-slate-700 mb-1">
                    Kelas & Sekolah Default
                  </label>
                  <input
                    id="t-kelas"
                    type="text"
                    value={defaultClass}
                    onChange={(e) => setDefaultClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="t-nosert" className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor Sertifikat Default
                  </label>
                  <input
                    id="t-nosert"
                    type="text"
                    value={defaultCertNo}
                    onChange={(e) => setDefaultCertNo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="t-kepsek" className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Kepala Sekolah
                  </label>
                  <input
                    id="t-kepsek"
                    type="text"
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    placeholder="Contoh: H. Ahmad, S.Pd., M.Pd."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="t-menu" className="block text-xs font-bold text-slate-700 mb-1">
                    Halaman Awal Saat Tautan Dibuka
                  </label>
                  <select
                    id="t-menu"
                    value={targetMenu}
                    onChange={(e) => setTargetMenu(e.target.value as SectionId)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="home">Menu Utama (Home)</option>
                    {menuDeepLinks.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleSaveCertConfig}
                  className="bouncy-btn px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <i className="fa-solid fa-floppy-disk"></i>
                  <span>Simpan Pengaturan Guru</span>
                </button>
              </div>
            </div>

            {/* Deep Links Per Lesson Section */}
            <div className="space-y-3">
              <div>
                <h3 className="font-bold text-lg text-slate-900">Link Langsung per Bagian Pembelajaran</h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Klik <strong>Buka</strong> untuk langsung meninjau bagian materi, atau <strong>Salin Link</strong> untuk dibagikan ke siswa.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {menuDeepLinks.map((m) => {
                  const linkParams = new URLSearchParams();
                  linkParams.set('menu', m.id);
                  if (curriculum.isCustom && curriculum.moduleId) {
                    linkParams.set('modul', curriculum.moduleId);
                  }
                  if (certAssetId) {
                    linkParams.set('cert', certAssetId);
                  }
                  const link = `${activeBaseUrl}?${linkParams.toString()}`;
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-1">
                          <i className={`fa-solid ${m.icon}`}></i>
                          <span>{m.label}</span>
                        </div>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => copyText(`menu-${m.id}`, link)}
                          className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                        >
                          {copiedId === `menu-${m.id}` ? 'Tersalin!' : 'Salin Link'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audioSynth.playClick();
                            onNavigate(m.id);
                          }}
                          className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs cursor-pointer"
                        >
                          Buka
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 1B: UPLOAD MODUL AJAR */}
        {activeTab === 'upload' && (
          <UploadModulPanel onNavigate={onNavigate} />
        )}

        {/* TAB 1C: UPLOAD TTD & STEMPEL SERTIFIKAT */}
        {activeTab === 'ttd' && (
          <SignatureStampManager />
        )}

        {/* TAB 2: ANSWER KEY FOR ALL QUESTIONS */}
        {activeTab === 'kunci' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Kunci Jawaban & Pembahasan Kuis ({curriculum.meta.topicTitle})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Panduan lengkap untuk guru saat mengulas hasil evaluasi bersama siswa di kelas.
                </p>
              </div>

              <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
                {(['mudah', 'sedang', 'sulit'] as QuizLvl[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      audioSynth.playClick();
                      setQuizLvl(lvl);
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                      quizLvl === lvl ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Level {lvl} ({curriculum.quizBank[lvl].length})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {currentQuestions.map((q, idx) => {
                const letters = ['A', 'B', 'C', 'D'];
                return (
                  <div key={q.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-700">
                        Soal {idx + 1} · {q.tpRef}
                      </span>
                      <span className="text-xs font-bold text-slate-900 bg-emerald-100 px-2.5 py-1 rounded-lg">
                        Kunci: {letters[q.correctIndex]}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{q.question}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm">
                      {q.options.map((opt, optIdx) => {
                        const isRight = optIdx === q.correctIndex;
                        return (
                          <div
                            key={opt}
                            className={`p-2.5 rounded-xl border ${
                              isRight
                                ? 'bg-emerald-50 border-emerald-400 font-bold text-emerald-950'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <span className="mr-1.5 font-bold">{letters[optIdx]}.</span>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-slate-600 bg-white rounded-xl border border-slate-200 p-3">
                      <strong className="text-slate-800">Pembahasan: </strong>
                      {q.optionFeedback[q.correctIndex]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SPREADSHEET & CSV REKAP */}
        {activeTab === 'spreadsheet' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-emerald-950">
                  Tautan Google Spreadsheet & Apps Script Kelas
                </h2>
                <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                  Simpan URL Google Spreadsheet Anda untuk akses cepat membuka rekap kelas, serta URL Web App Apps Script untuk sinkronisasi otomatis Papan Refleksi siswa.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="t-sheet-url" className="block text-xs font-bold text-emerald-950 mb-1">
                    URL Google Spreadsheet Kelas (Opsional)
                  </label>
                  <input
                    id="t-sheet-url"
                    type="url"
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="t-gas-url" className="block text-xs font-bold text-emerald-950 mb-1">
                    URL Web App Google Apps Script (/exec)
                  </label>
                  <input
                    id="t-gas-url"
                    type="url"
                    value={gasUrl}
                    onChange={(e) => setGasUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveSheetAndGas}
                  className="bouncy-btn px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <i className="fa-solid fa-floppy-disk"></i>
                  <span>Simpan Tautan Guru</span>
                </button>

                {validSheetUrl && (
                  <a
                    href={validSheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bouncy-btn px-5 py-2.5 rounded-xl bg-white border border-emerald-400 text-emerald-900 font-bold text-sm inline-flex items-center gap-2"
                  >
                    <i className="fa-solid fa-arrow-up-right-from-square"></i>
                    <span>Buka Google Spreadsheet</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="bouncy-btn px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <i className="fa-solid fa-file-csv"></i>
                  <span>Unduh Rekap Refleksi (.CSV)</span>
                </button>
              </div>

              {sheetSavedMsg && <p className="text-xs font-bold text-emerald-800">{sheetSavedMsg}</p>}
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-slate-900">Kode Backend Google Apps Script (Code.gs)</span>
                <button
                  type="button"
                  onClick={() => copyText('codegs', APPS_SCRIPT_CODE)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  {copiedId === 'codegs' ? 'Tersalin!' : 'Salin Code.gs'}
                </button>
              </div>
              <pre className="max-h-60 overflow-auto rounded-xl bg-slate-900 text-slate-100 p-4 text-xs leading-relaxed">
                {APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
