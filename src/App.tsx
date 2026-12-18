/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { SectionId } from './data/learningData';
import { useCurriculum } from './context/CurriculumContext';
import { audioSynth } from './utils/audioSynth';
import { quranAudio } from './utils/quranAudio';
import {
  HomeSection,
  TujuanSection,
  PemantikSection,
  MateriSection,
  SimulasiSection,
} from './components/InteractiveSections';
import { QuizSection, GamesSection } from './components/QuizAndGames';
import { KesimpulanSection, RefleksiSection } from './components/ConclusionAndReflection';
import { UploadModulPanel } from './components/UploadModulPanel';
import {
  TeacherPortal,
  getCombinedUrlParams,
  hydrateConfigFromUrlParams,
} from './components/TeacherPortal';
import { hydrateCertAssetsFromUrl } from './utils/certAssetsStorage';

const NAV_ITEMS: { id: SectionId; label: string; icon: string }[] = [
  { id: 'tujuan', label: 'Tujuan', icon: 'fa-bullseye' },
  { id: 'pemantik', label: 'Pemantik', icon: 'fa-lightbulb' },
  { id: 'materi', label: 'Materi', icon: 'fa-book-open' },
  { id: 'simulasi', label: 'Simulasi', icon: 'fa-sliders' },
  { id: 'kuis', label: 'Kuis', icon: 'fa-trophy' },
  { id: 'games', label: 'Games', icon: 'fa-gamepad' },
  { id: 'kesimpulan', label: 'Kesimpulan', icon: 'fa-check-double' },
  { id: 'refleksi', label: 'Refleksi', icon: 'fa-note-sticky' },
];

const VALID_SECTIONS: SectionId[] = [
  'home',
  'tujuan',
  'pemantik',
  'materi',
  'simulasi',
  'kuis',
  'games',
  'kesimpulan',
  'refleksi',
  'upload',
  'guru',
];

function getInitialSectionFromUrl(): SectionId {
  if (typeof window === 'undefined') return 'home';
  const normalizedPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (normalizedPath === '/guru' || normalizedPath.endsWith('/guru')) return 'guru';
  const params = getCombinedUrlParams();
  if (params.get('mode') === 'guru' || params.has('guru')) return 'guru';
  const menu = params.get('menu') as SectionId | null;
  if (menu && VALID_SECTIONS.includes(menu)) return menu;
  return 'home';
}

export default function App() {
  const { curriculum, loadingModule, moduleLoadError } = useCurriculum();
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    hydrateConfigFromUrlParams();
    return getInitialSectionFromUrl();
  });
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);

  useEffect(() => {
    void hydrateCertAssetsFromUrl();
    const syncFromUrl = () => {
      quranAudio.stop();
      hydrateConfigFromUrlParams();
      void hydrateCertAssetsFromUrl();
      setActiveSection(getInitialSectionFromUrl());
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  const navigateTo = (section: SectionId) => {
    quranAudio.stop();
    setActiveSection(section);
    try {
      const cleanPath = window.location.pathname.replace(/\/guru\/?$/i, '/') || '/';
      const params = new URLSearchParams(window.location.search);
      params.delete('mode');
      params.delete('menu');
      params.delete('guru');
      if (section === 'guru') {
        params.set('mode', 'guru');
      } else if (section !== 'home') {
        params.set('menu', section);
      }
      const qs = params.toString();
      window.history.replaceState(null, '', `${cleanPath}${qs ? `?${qs}` : ''}`);
    } catch {
      // ignore sandboxed iframe history restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    audioSynth.setEnabled(next);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800">
      {/* Header & Navigasi */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              navigateTo('home');
            }}
            className="flex items-center gap-3 text-left min-w-0 cursor-pointer shrink-0"
          >
            <span className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <i className="fa-solid fa-mosque"></i>
            </span>
            <div className="min-w-0">
              <div className="font-display font-bold text-base sm:text-lg text-slate-900 whitespace-nowrap truncate max-w-[180px] sm:max-w-xs md:max-w-md">
                {curriculum.meta.topicTitle}
              </div>
              <div className="text-xs font-semibold text-slate-500 whitespace-nowrap truncate max-w-[180px] sm:max-w-xs md:max-w-md">
                {curriculum.meta.subtitle}
              </div>
            </div>
          </button>

          {/* Actions: Upload Modul + Home + Audio Synthesizer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick();
                navigateTo('upload');
              }}
              className={`bouncy-btn px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeSection === 'upload'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900'
              }`}
            >
              <i className="fa-solid fa-file-arrow-up"></i>
              <span className="hidden sm:inline">Upload Modul</span>
            </button>

            {activeSection !== 'home' && (
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  navigateTo('home');
                }}
                className="bouncy-btn px-3 sm:px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-house"></i>
                <span className="hidden sm:inline">Menu Utama</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleAudio}
              className={`bouncy-btn px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                audioEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
              aria-pressed={audioEnabled}
            >
              <i className={`fa-solid ${audioEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}`}></i>
              <span>{audioEnabled ? 'Audio ON' : 'Audio OFF'}</span>
            </button>
          </div>
        </div>

        {/* Section Quick Stepper Bar when inside student subpages */}
        {activeSection !== 'home' && activeSection !== 'guru' && activeSection !== 'upload' && (
          <div className="border-t border-slate-100 bg-slate-50/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioSynth.playClick();
                      navigateTo(item.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <i className={`fa-solid ${item.icon}`}></i>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Active SPA Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {loadingModule && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 flex items-center gap-3 text-sm text-sky-950 font-semibold">
            <i className="fa-solid fa-circle-notch fa-spin text-sky-600"></i>
            <span>Memuat modul ajar dari tautan...</span>
          </div>
        )}

        {moduleLoadError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3 text-sm text-rose-900 font-semibold">
            <i className="fa-solid fa-triangle-exclamation text-rose-600"></i>
            <span>{moduleLoadError}</span>
          </div>
        )}

        {activeSection === 'home' && <HomeSection onNavigate={navigateTo} />}
        {activeSection === 'tujuan' && <TujuanSection onNext={() => navigateTo('pemantik')} />}
        {activeSection === 'pemantik' && <PemantikSection onNext={() => navigateTo('materi')} />}
        {activeSection === 'materi' && <MateriSection onNext={() => navigateTo('simulasi')} />}
        {activeSection === 'simulasi' && <SimulasiSection onNext={() => navigateTo('kuis')} />}
        {activeSection === 'kuis' && <QuizSection onNext={() => navigateTo('games')} />}
        {activeSection === 'games' && <GamesSection onNext={() => navigateTo('kesimpulan')} />}
        {activeSection === 'kesimpulan' && <KesimpulanSection onNext={() => navigateTo('refleksi')} />}
        {activeSection === 'refleksi' && <RefleksiSection />}
        {activeSection === 'upload' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-sm font-bold text-sky-700 mb-1">
                  Konversi Otomatis Modul Ajar · Word (.doc / .docx) & PDF (.pdf)
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Upload Modul Ajar
                </h1>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  navigateTo('home');
                }}
                className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer self-start"
              >
                <i className="fa-solid fa-arrow-left"></i>
                <span>Kembali ke Beranda</span>
              </button>
            </div>
            <UploadModulPanel onNavigate={navigateTo} />
          </div>
        )}
        {activeSection === 'guru' && <TeacherPortal onNavigate={navigateTo} />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-5 px-4 text-center text-sm font-semibold text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>by Yahya, S.Pd.I. Copyright 2026</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              navigateTo(activeSection === 'guru' ? 'home' : 'guru');
            }}
            className="text-emerald-700 hover:text-emerald-800 hover:underline font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <i className="fa-solid fa-user-tie text-xs"></i>
            <span>{activeSection === 'guru' ? 'Tampilan Siswa' : 'Portal Guru'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
