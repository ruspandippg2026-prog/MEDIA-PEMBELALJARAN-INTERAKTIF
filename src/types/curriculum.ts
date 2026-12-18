export type SectionId =
  | 'home'
  | 'tujuan'
  | 'pemantik'
  | 'materi'
  | 'simulasi'
  | 'kuis'
  | 'games'
  | 'kesimpulan'
  | 'refleksi'
  | 'upload'
  | 'guru';

export interface AyahRef {
  surah: number;
  ayah: number;
}

export interface QuranAudioTrack {
  primary: string;
  fallback: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  optionFeedback: [string, string, string, string];
  tpRef: string;
}

export interface ReflectionNote {
  id: string;
  name: string;
  feeling: string;
  message: string;
  color: 'amber' | 'emerald' | 'sky' | 'rose';
  timestamp: string;
}

export interface SortGameItem {
  id: string;
  text: string;
  category: 'taat' | 'maksiat' | 'musibah';
  explanation: string;
}

export interface SortCategoryMeta {
  id: 'taat' | 'maksiat' | 'musibah';
  label: string;
  sublabel: string;
  color: 'emerald' | 'sky' | 'amber';
}

export interface MemoryPair {
  id: string;
  term: string;
  match: string;
}

export interface CurriculumMeta {
  subject: string;
  gradeLevel: string;
  topicTitle: string;
  subtitle: string;
  heroDescription: string;
  schoolName: string;
  teacherName: string;
  sourceFileName?: string;
}

export interface TujuanItem {
  number: string;
  title: string;
  desc: string;
  icon: string;
  accent: 'emerald' | 'sky' | 'amber' | 'rose';
}

export interface PemantikCard {
  id: number;
  tag: string;
  frontTitle: string;
  frontQuestion: string;
  backTitle: string;
  backAnswer: string;
  dalil: string;
  arabic?: string;
  audioTracks?: QuranAudioTrack[];
  ayahRefs?: AyahRef[];
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
}

export interface MateriPengertianTab {
  id: 'pengertian';
  label: string;
  icon: string;
  title: string;
  summary: string;
  points: { heading: string; text: string }[];
  arabic?: string;
  surahRef?: string;
  audioTracks?: QuranAudioTrack[];
  ayahRefs?: AyahRef[];
  translation?: string;
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
}

export interface MateriMacamTab {
  id: 'macam';
  label: string;
  icon: string;
  title: string;
  summary: string;
  pillars: {
    name: string;
    arabicTerm?: string;
    arabicScript?: string;
    color: 'emerald' | 'sky' | 'amber';
    desc: string;
    examples: string[];
  }[];
  arabic?: string;
  surahRef?: string;
  audioTracks?: QuranAudioTrack[];
  ayahRefs?: AyahRef[];
  translation?: string;
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
}

export interface MateriHikmahTab {
  id: 'hikmah';
  label: string;
  icon: string;
  title: string;
  summary: string;
  hikmahList: { title: string; ref: string; detail: string }[];
  arabic?: string;
  surahRef?: string;
  audioTracks?: QuranAudioTrack[];
  ayahRefs?: AyahRef[];
  translation?: string;
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
}

export interface MateriPenerapanTab {
  id: 'penerapan';
  label: string;
  icon: string;
  title: string;
  summary: string;
  formula: { step: string; desc: string }[];
  arabic?: string;
  surahRef?: string;
  audioTracks?: QuranAudioTrack[];
  ayahRefs?: AyahRef[];
  translation?: string;
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
}

export type MateriTabItem =
  | MateriPengertianTab
  | MateriMacamTab
  | MateriHikmahTab
  | MateriPenerapanTab;

export interface SimulasiScenario {
  id: string;
  title: string;
  category: string;
  situation: string;
  pillar: string;
  dalil: string;
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
  actionSteps: string[];
}

export interface KesimpulanData {
  quoteRef: string;
  quoteArabic?: string;
  quoteAudioTracks?: QuranAudioTrack[];
  quoteAyahRefs?: AyahRef[];
  quoteText: string;
  quoteTafsirAlMisbah?: string;
  quoteImamSyafii?: string;
  commitments: string[];
}

export interface RefleksiData {
  guidingQuestions: { title: string; prompt: string }[];
  initialNotes: ReflectionNote[];
}

export interface LearningCurriculum {
  moduleId?: string;
  isCustom?: boolean;
  meta: CurriculumMeta;
  tujuan: TujuanItem[];
  pemantik: PemantikCard[];
  materi: [MateriPengertianTab, MateriMacamTab, MateriHikmahTab, MateriPenerapanTab];
  simulasi: SimulasiScenario[];
  quizBank: Record<'mudah' | 'sedang' | 'sulit', QuizQuestion[]>;
  games: {
    sortCategories: [SortCategoryMeta, SortCategoryMeta, SortCategoryMeta];
    sortItems: SortGameItem[];
    memoryPairs: MemoryPair[];
  };
  kesimpulan: KesimpulanData;
  refleksi: RefleksiData;
}

export function buildHusaryTracks(ayahRefs?: AyahRef[]): QuranAudioTrack[] {
  if (!Array.isArray(ayahRefs) || ayahRefs.length === 0) return [];
  return ayahRefs
    .filter(
      (r) =>
        Number.isInteger(r.surah) &&
        r.surah >= 1 &&
        r.surah <= 114 &&
        Number.isInteger(r.ayah) &&
        r.ayah >= 1 &&
        r.ayah <= 286
    )
    .map((r) => {
      const s = String(r.surah).padStart(3, '0');
      const a = String(r.ayah).padStart(3, '0');
      const url = `https://everyayah.com/data/Husary_128kbps/${s}${a}.mp3`;
      return { primary: url, fallback: url };
    });
}
