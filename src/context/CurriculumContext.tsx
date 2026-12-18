import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_CURRICULUM } from '../data/learningData';
import { buildHusaryTracks, LearningCurriculum } from '../types/curriculum';

const STORAGE_CURRICULUM_KEY = 'pai_custom_curriculum_v1';

interface CurriculumContextValue {
  curriculum: LearningCurriculum;
  loadingModule: boolean;
  moduleLoadError: string;
  applyCustomCurriculum: (next: LearningCurriculum) => void;
  resetToDefaultCurriculum: () => void;
}

const CurriculumContext = createContext<CurriculumContextValue | null>(null);

function cleanSubjectLabel(text: string | undefined): string {
  return (text || '')
    .replace(/\s*\bdan\s+Budi\s+Pekerti\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeCurriculumAudio(data: LearningCurriculum): LearningCurriculum {
  return {
    ...data,
    meta: {
      ...data.meta,
      subject: cleanSubjectLabel(data.meta?.subject),
      subtitle: cleanSubjectLabel(data.meta?.subtitle),
    },
    pemantik: data.pemantik.map((card) => ({
      ...card,
      audioTracks:
        card.audioTracks && card.audioTracks.length > 0
          ? card.audioTracks
          : buildHusaryTracks(card.ayahRefs),
    })),
    materi: [
      {
        ...data.materi[0],
        audioTracks:
          data.materi[0].audioTracks && data.materi[0].audioTracks.length > 0
            ? data.materi[0].audioTracks
            : buildHusaryTracks(data.materi[0].ayahRefs),
      },
      {
        ...data.materi[1],
        audioTracks:
          data.materi[1].audioTracks && data.materi[1].audioTracks.length > 0
            ? data.materi[1].audioTracks
            : buildHusaryTracks(data.materi[1].ayahRefs),
      },
      {
        ...data.materi[2],
        audioTracks:
          data.materi[2].audioTracks && data.materi[2].audioTracks.length > 0
            ? data.materi[2].audioTracks
            : buildHusaryTracks(data.materi[2].ayahRefs),
      },
      {
        ...data.materi[3],
        audioTracks:
          data.materi[3].audioTracks && data.materi[3].audioTracks.length > 0
            ? data.materi[3].audioTracks
            : buildHusaryTracks(data.materi[3].ayahRefs),
      },
    ],
    kesimpulan: {
      ...data.kesimpulan,
      quoteAudioTracks:
        data.kesimpulan.quoteAudioTracks && data.kesimpulan.quoteAudioTracks.length > 0
          ? data.kesimpulan.quoteAudioTracks
          : buildHusaryTracks(data.kesimpulan.quoteAyahRefs),
    },
  };
}

function getModulParamFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const searchParams = new URLSearchParams(window.location.search);
  const fromSearch = searchParams.get('modul');
  if (fromSearch && /^[a-zA-Z0-9_-]{4,40}$/.test(fromSearch)) return fromSearch;

  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash) {
    const hashParams = new URLSearchParams(rawHash.startsWith('?') ? rawHash.slice(1) : rawHash);
    const fromHash = hashParams.get('modul');
    if (fromHash && /^[a-zA-Z0-9_-]{4,40}$/.test(fromHash)) return fromHash;
  }
  return null;
}

export const CurriculumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [curriculum, setCurriculum] = useState<LearningCurriculum>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CURRICULUM_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LearningCurriculum;
        if (parsed && parsed.meta && parsed.tujuan && parsed.quizBank) {
          return normalizeCurriculumAudio(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CURRICULUM;
  });

  const [loadingModule, setLoadingModule] = useState<boolean>(false);
  const [moduleLoadError, setModuleLoadError] = useState<string>('');

  useEffect(() => {
    const modId = getModulParamFromUrl();
    if (!modId) return;
    if (curriculum.moduleId === modId && curriculum.isCustom) return;

    let cancelled = false;
    setLoadingModule(true);
    setModuleLoadError('');

    fetch(`/api/modul/${encodeURIComponent(modId)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || 'Gagal memuat modul ajar.');
        return json.curriculum as LearningCurriculum;
      })
      .then((loaded) => {
        if (cancelled) return;
        const normalized = normalizeCurriculumAudio({ ...loaded, moduleId: modId, isCustom: true });
        setCurriculum(normalized);
        try {
          localStorage.setItem(STORAGE_CURRICULUM_KEY, JSON.stringify(normalized));
        } catch {
          // ignore
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setModuleLoadError(err instanceof Error ? err.message : 'Modul ajar tidak ditemukan.');
      })
      .finally(() => {
        if (!cancelled) setLoadingModule(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const applyCustomCurriculum = useCallback((next: LearningCurriculum) => {
    const normalized = normalizeCurriculumAudio({ ...next, isCustom: true });
    setCurriculum(normalized);
    setModuleLoadError('');
    try {
      localStorage.setItem(STORAGE_CURRICULUM_KEY, JSON.stringify(normalized));
      if (normalized.moduleId) {
        const url = new URL(window.location.href);
        url.searchParams.set('modul', normalized.moduleId);
        window.history.replaceState(null, '', url.toString());
      }
    } catch {
      // ignore
    }
  }, []);

  const resetToDefaultCurriculum = useCallback(() => {
    setCurriculum(DEFAULT_CURRICULUM);
    setModuleLoadError('');
    try {
      localStorage.removeItem(STORAGE_CURRICULUM_KEY);
      const url = new URL(window.location.href);
      url.searchParams.delete('modul');
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore
    }
  }, []);

  return (
    <CurriculumContext.Provider
      value={{
        curriculum,
        loadingModule,
        moduleLoadError,
        applyCustomCurriculum,
        resetToDefaultCurriculum,
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
};

export function useCurriculum(): CurriculumContextValue {
  const ctx = useContext(CurriculumContext);
  if (!ctx) {
    throw new Error('useCurriculum must be used inside CurriculumProvider');
  }
  return ctx;
}
