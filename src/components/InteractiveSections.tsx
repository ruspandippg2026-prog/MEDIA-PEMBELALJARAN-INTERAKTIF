import React, { useState, useEffect } from 'react';
import { SectionId, GENERATED_IMAGES } from '../data/learningData';
import { useCurriculum } from '../context/CurriculumContext';
import { audioSynth } from '../utils/audioSynth';
import { quranAudio } from '../utils/quranAudio';
import { QuranAudioButton } from './QuranAudioButton';
import { resolveQuranCommentary } from '../data/tafsirFallback';

interface NavProps {
  onNavigate: (section: SectionId) => void;
}

export const HomeSection: React.FC<NavProps> = ({ onNavigate }) => {
  const { curriculum, resetToDefaultCurriculum } = useCurriculum();
  const [heroSrc, setHeroSrc] = useState<string>(GENERATED_IMAGES.userHeroRef);
  const [heroFallbackStep, setHeroFallbackStep] = useState<number>(0);

  const totalQuizCount =
    curriculum.quizBank.mudah.length +
    curriculum.quizBank.sedang.length +
    curriculum.quizBank.sulit.length;

  const handleHeroError = () => {
    if (heroFallbackStep === 0) {
      setHeroSrc(GENERATED_IMAGES.hero);
      setHeroFallbackStep(1);
    } else {
      setHeroFallbackStep(2);
    }
  };

  const quickCards: {
    id: SectionId;
    title: string;
    desc: string;
    icon: string;
    bg: string;
    iconColor: string;
  }[] = [
    {
      id: 'tujuan',
      title: 'Tujuan Pembelajaran',
      desc: `${curriculum.tujuan.length} target kompetensi inti & manfaat nyata pembelajaran.`,
      icon: 'fa-bullseye',
      bg: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
      iconColor: 'bg-emerald-600 text-white',
    },
    {
      id: 'pemantik',
      title: 'Pertanyaan Pemantik',
      desc: `Latihan mindfulness & ${curriculum.pemantik.length} kartu balik pemicu rasa ingin tahu.`,
      icon: 'fa-lightbulb',
      bg: 'bg-amber-50 border-amber-200 hover:border-amber-400',
      iconColor: 'bg-amber-500 text-white',
    },
    {
      id: 'materi',
      title: 'Materi Interaktif',
      desc: `${curriculum.materi.map((m) => m.label).slice(0, 3).join(', ')} & penerapan.`,
      icon: 'fa-book-open',
      bg: 'bg-sky-50 border-sky-200 hover:border-sky-400',
      iconColor: 'bg-sky-600 text-white',
    },
    {
      id: 'simulasi',
      title: 'Simulasi Kasus',
      desc: `Lab kendali diri menghadapi ${curriculum.simulasi.length} skenario nyata sesuai modul.`,
      icon: 'fa-sliders',
      bg: 'bg-teal-50 border-teal-200 hover:border-teal-400',
      iconColor: 'bg-teal-600 text-white',
    },
    {
      id: 'kuis',
      title: 'Kuis 3 Level + Sertifikat',
      desc: `${totalQuizCount} soal (Mudah, Sedang, Sulit) dengan umpan balik & sertifikat.`,
      icon: 'fa-trophy',
      bg: 'bg-rose-50 border-rose-200 hover:border-rose-400',
      iconColor: 'bg-rose-500 text-white',
    },
    {
      id: 'games',
      title: 'Games Edukatif',
      desc: `Pilah ${curriculum.games.sortItems.length} Kartu Konsep dan ${curriculum.games.memoryPairs.length} Pasang Memory Match.`,
      icon: 'fa-gamepad',
      bg: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
      iconColor: 'bg-indigo-600 text-white',
    },
    {
      id: 'kesimpulan',
      title: 'Kesimpulan & Komitmen',
      desc: `Intisari materi dan ${curriculum.kesimpulan.commitments.length} daftar komitmen kebaikan harian.`,
      icon: 'fa-check-double',
      bg: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
      iconColor: 'bg-emerald-700 text-white',
    },
    {
      id: 'refleksi',
      title: 'Papan Refleksi',
      desc: 'Sticky notes kolaboratif terhubung Google Spreadsheet.',
      icon: 'fa-note-sticky',
      bg: 'bg-amber-50 border-amber-200 hover:border-amber-400',
      iconColor: 'bg-amber-600 text-white',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Custom Module Active Notice */}
      {curriculum.isCustom && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-emerald-950">
            <i className="fa-solid fa-file-circle-check text-emerald-600 text-base"></i>
            <span>
              Aktif dari Modul Ajar unggahan: <strong>{curriculum.meta.topicTitle}</strong>
              {curriculum.meta.sourceFileName ? ` (${curriculum.meta.sourceFileName})` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick();
                onNavigate('upload');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-bold text-xs cursor-pointer"
            >
              Ganti Modul
            </button>
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick();
                resetToDefaultCurriculum();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs cursor-pointer"
            >
              Reset Default
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-emerald-700">
              <span>{curriculum.meta.schoolName}</span>
              <span aria-hidden="true">·</span>
              <span>{curriculum.meta.gradeLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{curriculum.meta.subject}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-slate-900 leading-tight [text-wrap:balance]">
              {curriculum.meta.topicTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {curriculum.meta.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  onNavigate('tujuan');
                }}
                className="bouncy-btn inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-md shadow-emerald-600/20 cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-rocket"></i>
                <span>Mulai Belajar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  onNavigate('simulasi');
                }}
                className="bouncy-btn inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-base cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-sliders"></i>
                <span>Coba Simulasi</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  onNavigate('upload');
                }}
                className="bouncy-btn inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-bold text-base cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-file-arrow-up"></i>
                <span>Upload Modul Ajar</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 p-5 sm:p-7 flex flex-col items-center justify-center gap-4 border-t lg:border-t-0 lg:border-l border-slate-100">
            {heroFallbackStep < 2 ? (
              <div className="w-full rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
                <img
                  src={heroSrc}
                  alt={`Ilustrasi Pembelajaran ${curriculum.meta.topicTitle}`}
                  referrerPolicy="no-referrer"
                  onError={handleHeroError}
                  className="w-full h-60 sm:h-72 object-cover object-center"
                />
              </div>
            ) : (
              <div className="w-full h-60 sm:h-72 rounded-2xl bg-gradient-to-br from-emerald-100 to-sky-100 flex flex-col items-center justify-center p-6 text-center">
                <i className="fa-solid fa-chalkboard-user text-5xl text-emerald-700 mb-3"></i>
                <p className="font-display font-bold text-lg text-slate-800">{curriculum.meta.subtitle}</p>
                <p className="text-sm text-slate-600">{curriculum.meta.topicTitle}</p>
              </div>
            )}

            {/* Secondary crisp classroom visual preview when user URL loads */}
            {heroFallbackStep === 0 && (
              <div className="w-full flex items-center gap-3 bg-white/90 rounded-2xl p-3 border border-slate-200">
                <img
                  src={GENERATED_IMAGES.hero}
                  alt={`Ilustrasi Kelas ${curriculum.meta.schoolName}`}
                  className="w-16 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-800 truncate">{curriculum.meta.subtitle}</p>
                  <p className="text-xs text-slate-500 truncate">
                    Dilengkapi Simulasi, {totalQuizCount} Soal Kuis & Game
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Petunjuk Penggunaan Multimedia */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Petunjuk Penggunaan Multimedia</h2>
            <p className="text-sm text-slate-500">Ikuti alur belajar bertahap agar pemahamanmu maksimal</p>
          </div>
          <span className="text-xs font-semibold text-sky-700">4 Langkah Mudah</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: 'Langkah 1',
              title: 'Pahami Tujuan & Pemantik',
              text: 'Buka Tujuan Pembelajaran, lalu lakukan latihan napas dan balik kartu pemantik.',
              icon: 'fa-compass',
              color: 'text-emerald-600 bg-emerald-50',
            },
            {
              step: 'Langkah 2',
              title: 'Eksplorasi Materi & Simulasi',
              text: 'Pelajari 4 tab materi interaktif dan uji keputusanmu di Simulator Kasus.',
              icon: 'fa-sliders',
              color: 'text-sky-600 bg-sky-50',
            },
            {
              step: 'Langkah 3',
              title: 'Taklukkan Kuis & Games',
              text: 'Mainkan game sortir & memory match, lalu raih sertifikat pada Kuis 3 Level.',
              icon: 'fa-award',
              color: 'text-amber-600 bg-amber-50',
            },
            {
              step: 'Langkah 4',
              title: 'Simpulkan & Tulis Refleksi',
              text: 'Tandai komitmen harianmu dan tempel sticky note di Papan Refleksi kelas.',
              icon: 'fa-note-sticky',
              color: 'text-rose-600 bg-rose-50',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{item.step}</span>
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.color}`}>
                  <i className={`fa-solid ${item.icon}`}></i>
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Grid Kartu Navigasi Cepat */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Jelajahi Menu Pembelajaran</h2>
            <p className="text-sm text-slate-500">Pilih langsung bagian yang ingin kamu pelajari atau unggah modul ajar baru</p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNavigate('upload');
            }}
            className="bouncy-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-file-word"></i>
            <span>Upload Modul Word / PDF</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                audioSynth.playClick();
                onNavigate(card.id);
              }}
              className={`bouncy-card text-left rounded-3xl border p-5 flex flex-col justify-between gap-4 cursor-pointer shadow-sm ${card.bg}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm shrink-0 ${card.iconColor}`}>
                  <i className={`fa-solid ${card.icon}`}></i>
                </span>
                <i className="fa-solid fa-arrow-right text-slate-400 mt-1"></i>
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-1">{card.title}</h3>
                <p className="text-sm text-slate-600 leading-snug">{card.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export const TujuanSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const accentStyles: Record<string, string> = {
    emerald: 'bg-emerald-600 text-white',
    sky: 'bg-sky-600 text-white',
    amber: 'bg-amber-500 text-white',
    rose: 'bg-rose-500 text-white',
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-bold text-emerald-700 mb-1">
              Kompetensi Inti · {curriculum.meta.gradeLevel} · {curriculum.meta.subject}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Tujuan Pembelajaran: {curriculum.meta.topicTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer self-start md:self-auto whitespace-nowrap"
          >
            <span>Lanjut ke Pertanyaan Pemantik</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {curriculum.tujuan.map((tp) => (
            <div
              key={tp.number}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-slate-500">Target {tp.number}</span>
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${accentStyles[tp.accent] || accentStyles.emerald}`}>
                  <i className={`fa-solid ${tp.icon || 'fa-bullseye'}`}></i>
                </span>
              </div>
              <h3 className="font-bold text-lg text-slate-900 leading-snug">{tp.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{tp.desc}</p>
            </div>
          ))}

          {/* Benefits & Prior Experience Card */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 flex flex-col justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">Manfaat Pembelajaran</span>
              <h3 className="font-bold text-lg mt-1 mb-2">Tangguh di Sekolah, Bermakna di Kehidupan</h3>
              <p className="text-sm text-emerald-50 leading-relaxed">
                Menghubungkan materi {curriculum.meta.topicTitle} dengan pengalaman nyata siswa agar ilmu tidak berhenti di hafalan, tetapi menjadi karakter kuat sehari-hari.
              </p>
            </div>
            <div className="pt-2 border-t border-emerald-500/40 text-xs font-semibold text-emerald-100 flex items-center gap-2">
              <i className="fa-solid fa-circle-check"></i>
              <span>{curriculum.meta.subtitle}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PemantikSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [breathingActive, setBreathingActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(12);
  const [breathPhase, setBreathPhase] = useState<'Tarik Napas' | 'Tahan Sebentar' | 'Hembuskan Perlahan'>('Tarik Napas');

  useEffect(() => {
    setFlipped({});
  }, [curriculum.moduleId]);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          audioSynth.playCorrect();
          return 12;
        }
        const next = prev - 1;
        if (next > 8) setBreathPhase('Tarik Napas');
        else if (next > 4) setBreathPhase('Tahan Sebentar');
        else setBreathPhase('Hembuskan Perlahan');
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [breathingActive]);

  const toggleCard = (id: number) => {
    audioSynth.playFlip();
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Mindfulness Starter */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            <img
              src={GENERATED_IMAGES.mindfulness}
              alt="Ilustrasi Mindfulness dan Ketenangan Pikiran Sebelum Belajar"
              className="w-full h-56 sm:h-64 object-cover rounded-2xl border border-slate-200"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="text-sm font-bold text-sky-700">Aktivitas Mindfulness · Tenangkan Pikiran</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Jeda Sejenak Sebelum Belajar
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Sebelum mendalami materi <strong>{curriculum.meta.topicTitle}</strong>, mari tenangkan pikiran dan fokuskan perhatian sejenak.
              Tekan tombol di bawah untuk latihan napas 12 detik sebelum membuka kartu pemantik.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  setSecondsLeft(12);
                  setBreathPhase('Tarik Napas');
                  setBreathingActive((v) => !v);
                }}
                className={`bouncy-btn px-5 py-3 rounded-2xl font-bold text-white inline-flex items-center gap-2 cursor-pointer ${
                  breathingActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-sky-600 hover:bg-sky-700'
                }`}
              >
                <i className={`fa-solid ${breathingActive ? 'fa-pause' : 'fa-lungs'}`}></i>
                <span>{breathingActive ? 'Hentikan Latihan' : 'Mulai Latihan Napas (12 Detik)'}</span>
              </button>

              <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <span className="font-display font-bold text-xl text-sky-700 tabular-nums">{secondsLeft}d</span>
                <span className="text-sm font-semibold text-slate-700">
                  {breathingActive ? breathPhase : 'Siap menenangkan diri'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Flip Cards */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
              {curriculum.pemantik.length} Kartu Pemantik Rasa Ingin Tahu
            </h3>
            <p className="text-sm text-slate-500">Klik kartu untuk membalik dan menemukan penjelasan intinya</p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap self-start"
          >
            <span>Masuk ke Materi Belajar</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {curriculum.pemantik.map((card) => {
            const isFlipped = !!flipped[card.id];
            const hasArabicOrAudio = Boolean(card.arabic || (card.audioTracks && card.audioTracks.length > 0));
            const commentary = resolveQuranCommentary({
              tafsirAlMisbah: card.tafsirAlMisbah,
              imamSyafiiOpinion: card.imamSyafiiOpinion,
              ayahRefs: card.ayahRefs,
              surahRef: card.dalil,
              arabic: card.arabic,
            });
            return (
              <div key={card.id} className="space-y-3">
                <div className="perspective-1000">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleCard(card.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleCard(card.id);
                      }
                    }}
                    className="w-full text-left cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 rounded-3xl"
                    aria-label={`Balik kartu pemantik ${card.id}`}
                  >
                    <div
                      className={`relative w-full min-h-[350px] transition-transform duration-500 transform-style-3d ${
                        isFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      {/* Front */}
                      <div className="absolute inset-0 backface-hidden rounded-3xl bg-amber-50 border-2 border-amber-200 p-6 flex flex-col justify-between shadow-sm">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-xs font-bold text-amber-800">{card.tag}</span>
                            <span className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                              <i className="fa-solid fa-question"></i>
                            </span>
                          </div>
                          <h4 className="font-bold text-xl text-slate-900 mb-3">{card.frontTitle}</h4>
                          <p className="text-slate-700 leading-relaxed">{card.frontQuestion}</p>
                        </div>
                        <div className="pt-4 border-t border-amber-200/70 flex items-center justify-between text-sm font-bold text-amber-800">
                          <span>Klik kartu untuk membuka jawaban</span>
                          <i className="fa-solid fa-rotate"></i>
                        </div>
                      </div>

                      {/* Back */}
                      <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-emerald-700 text-white p-6 flex flex-col justify-between shadow-md">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-100">Sudut Pandang Materi</span>
                            {hasArabicOrAudio && (
                              <QuranAudioButton
                                audioId={`pemantik-${card.id}`}
                                arabicText={card.arabic || ''}
                                tracks={card.audioTracks}
                                label="Dengar Tartil"
                                variant="light"
                              />
                            )}
                          </div>
                          <h4 className="font-bold text-lg sm:text-xl">{card.backTitle}</h4>
                          <p className="text-emerald-50 text-xs sm:text-sm leading-relaxed">{card.backAnswer}</p>
                          {card.arabic && (
                            <p className="font-arabic text-base sm:text-lg text-right leading-relaxed text-amber-200 pt-1">
                              {card.arabic}
                            </p>
                          )}
                        </div>
                        <div className="pt-2.5 border-t border-emerald-500/70 text-xs font-semibold text-emerald-100 flex items-center justify-between gap-2">
                          <span>{card.dalil}</span>
                          <i className="fa-solid fa-rotate shrink-0"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {isFlipped && commentary && (
                  <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-3 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 border-b border-emerald-200/80 pb-2">
                      <i className="fa-solid fa-book-quran text-emerald-700"></i>
                      <span>Kajian Dalil · {card.dalil.split('—')[0].trim()}</span>
                    </div>
                    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-700">
                      <div className="rounded-xl bg-white border border-emerald-100 p-3">
                        <div className="font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
                          <i className="fa-solid fa-mosque text-[11px]"></i>
                          <span>Tafsir Al-Misbah (M. Quraish Shihab)</span>
                        </div>
                        <p>{commentary.tafsirAlMisbah}</p>
                      </div>
                      <div className="rounded-xl bg-white border border-amber-200/80 p-3">
                        <div className="font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                          <i className="fa-solid fa-scale-balanced text-[11px]"></i>
                          <span>Pendapat Imam Asy-Syafi&apos;i</span>
                        </div>
                        <p>{commentary.imamSyafiiOpinion}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const MateriSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const materiTabs = curriculum.materi;
  const [activeTab, setActiveTab] = useState<string>(materiTabs[0].id);
  const [understoodTabs, setUnderstoodTabs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab(materiTabs[0].id);
    setUnderstoodTabs({});
  }, [curriculum.moduleId, materiTabs]);

  const currentTab = materiTabs.find((t) => t.id === activeTab) || materiTabs[0];
  const understoodCount = Object.values(understoodTabs).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-bold text-sky-700 mb-1">
              Eksplorasi Materi · {understoodCount} / {materiTabs.length} Bagian Dipahami
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Materi Belajar: {curriculum.meta.topicTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap self-start"
          >
            <span>Lanjut ke Simulasi</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        {/* Sub-tab navigation */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-2xl mb-6">
          {materiTabs.map((tab) => {
            const active = tab.id === activeTab;
            const done = !!understoodTabs[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  quranAudio.stop();
                  setActiveTab(tab.id);
                }}
                className={`flex-1 min-w-[150px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <i className={`fa-solid ${tab.icon}`}></i>
                <span>{tab.label}</span>
                {done && <i className="fa-solid fa-circle-check text-emerald-500"></i>}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6">
            <h3 className="font-bold text-xl sm:text-2xl text-slate-900 mb-2">{currentTab.title}</h3>
            <p className="text-slate-700 leading-relaxed">{currentTab.summary}</p>
          </div>

          {/* Tab 1: Pengertian & Konsep */}
          {'points' in currentTab && currentTab.points && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentTab.points.map((pt, i) => (
                <div key={`${pt.heading}-${i}`} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
                  <span className="text-xs font-bold text-emerald-700">Poin 0{i + 1}</span>
                  <h4 className="font-bold text-slate-900 text-base">{pt.heading}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{pt.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: 3 Pilar / Klasifikasi */}
          {'pillars' in currentTab && currentTab.pillars && (
            <div className="space-y-5">
              {!curriculum.isCustom && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                  <img
                    src={GENERATED_IMAGES.tigaSabar}
                    alt="Ilustrasi Tiga Pilar Macam-Macam Sabar dalam Islam"
                    className="w-full max-h-80 object-contain mx-auto bg-white"
                  />
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {currentTab.pillars.map((pillar, pIdx) => {
                  const boxStyle =
                    pillar.color === 'emerald'
                      ? 'bg-emerald-50 border-emerald-200'
                      : pillar.color === 'sky'
                      ? 'bg-sky-50 border-sky-200'
                      : 'bg-amber-50 border-amber-200';
                  return (
                    <div key={`${pillar.name}-${pIdx}`} className={`rounded-2xl border p-5 space-y-3 ${boxStyle}`}>
                      <div className="space-y-1.5">
                        {pillar.arabicScript && (
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-arabic text-xl font-bold text-slate-900">{pillar.arabicScript}</p>
                            <QuranAudioButton
                              audioId={`pillar-${pIdx}-${pillar.arabicTerm || pillar.name}`}
                              arabicText={pillar.arabicScript}
                              variant="compact"
                            />
                          </div>
                        )}
                        {pillar.arabicTerm && (
                          <p className="text-xs font-bold text-slate-500 italic">{pillar.arabicTerm}</p>
                        )}
                        <h4 className="font-bold text-lg text-slate-900">{pillar.name}</h4>
                      </div>
                      <p className="text-sm text-slate-700">{pillar.desc}</p>
                      <ul className="space-y-1.5 text-sm text-slate-700 pt-1">
                        {pillar.examples.map((ex, eIdx) => (
                          <li key={`${ex}-${eIdx}`} className="flex items-start gap-2">
                            <i className="fa-solid fa-check text-emerald-600 mt-1 shrink-0 text-xs"></i>
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Hikmah / Manfaat */}
          {'hikmahList' in currentTab && currentTab.hikmahList && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentTab.hikmahList.map((hk, hIdx) => (
                <div key={`${hk.title}-${hIdx}`} className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 space-y-2">
                  <div className="text-xs font-bold text-amber-800">{hk.ref}</div>
                  <h4 className="font-bold text-lg text-slate-900">{hk.title}</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{hk.detail}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab 4: Penerapan & Karakter */}
          {'formula' in currentTab && currentTab.formula && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentTab.formula.map((f, fIdx) => (
                <div key={`${f.step}-${fIdx}`} className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5 space-y-2">
                  <h4 className="font-bold text-base text-sky-900">{f.step}</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Arabic Dalil Box + Tafsir Al-Misbah & Imam Syafi'i */}
          {(() => {
            const tabCommentary = resolveQuranCommentary({
              tafsirAlMisbah: currentTab.tafsirAlMisbah,
              imamSyafiiOpinion: currentTab.imamSyafiiOpinion,
              ayahRefs: currentTab.ayahRefs,
              surahRef: currentTab.surahRef,
              arabic: currentTab.arabic,
            });
            const commentaryGrid = tabCommentary ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-emerald-700/70">
                <div className="rounded-xl bg-emerald-950/55 border border-emerald-700/70 p-4 space-y-1.5">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <i className="fa-solid fa-mosque"></i>
                    <span>Tafsir Al-Misbah (M. Quraish Shihab)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-50 leading-relaxed">
                    {tabCommentary.tafsirAlMisbah}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-950/55 border border-emerald-700/70 p-4 space-y-1.5">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <i className="fa-solid fa-scale-balanced"></i>
                    <span>Pendapat Imam Asy-Syafi&apos;i</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-50 leading-relaxed">
                    {tabCommentary.imamSyafiiOpinion}
                  </p>
                </div>
              </div>
            ) : null;

            if (currentTab.arabic) {
              return (
                <div className="rounded-2xl bg-emerald-900 text-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/80 pb-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-200">
                      <i className="fa-solid fa-book-quran text-amber-300"></i>
                      <span>
                        Dalil Al-Qur&apos;an{currentTab.surahRef ? ` · ${currentTab.surahRef}` : ''}
                        {currentTab.audioTracks && currentTab.audioTracks.length > 0 ? ' · Tartil Syaikh Al-Husary' : ''}
                      </span>
                    </div>
                    <QuranAudioButton
                      audioId={`materi-${currentTab.id}`}
                      arabicText={currentTab.arabic}
                      tracks={currentTab.audioTracks}
                      label="Putar Bacaan Tartil"
                    />
                  </div>
                  <p className="font-arabic text-2xl sm:text-3xl leading-loose text-right">{currentTab.arabic}</p>
                  {currentTab.translation && (
                    <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">{currentTab.translation}</p>
                  )}
                  {commentaryGrid}
                </div>
              );
            }

            if (currentTab.translation) {
              return (
                <div className="rounded-2xl bg-emerald-900 text-white p-5 space-y-3">
                  <div className="text-xs font-bold text-emerald-200 flex items-center gap-2">
                    <i className="fa-solid fa-quote-left text-amber-300"></i>
                    <span>{currentTab.surahRef || 'Catatan Inti / Referensi Modul'}</span>
                  </div>
                  <p className="text-sm sm:text-base text-emerald-50 leading-relaxed">{currentTab.translation}</p>
                  {commentaryGrid}
                </div>
              );
            }

            return null;
          })()}

          {/* Mark as Understood */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const nextState = !understoodTabs[currentTab.id];
                if (nextState) audioSynth.playCorrect();
                else audioSynth.playClick();
                setUnderstoodTabs((prev) => ({ ...prev, [currentTab.id]: nextState }));
              }}
              className={`bouncy-btn px-5 py-3 rounded-2xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer ${
                understoodTabs[currentTab.id]
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              <i className={`fa-solid ${understoodTabs[currentTab.id] ? 'fa-circle-check' : 'fa-check'}`}></i>
              <span>
                {understoodTabs[currentTab.id]
                  ? 'Sudah Dipahami (Klik untuk ubah)'
                  : 'Tandai Bagian Ini Sudah Dipahami'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              {materiTabs.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    audioSynth.playClick();
                    quranAudio.stop();
                    setActiveTab(t.id);
                  }}
                  className={`w-9 h-9 rounded-xl font-bold text-xs cursor-pointer ${
                    t.id === activeTab
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SimulasiSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const scenarios = curriculum.simulasi;
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id || '');
  const [kendaliEmosi, setKendaliEmosi] = useState<number>(65);
  const [ikhlasIstighfar, setIkhlasIstighfar] = useState<number>(70);
  const [ikhtiarTawakal, setIkhtiarTawakal] = useState<number>(75);

  useEffect(() => {
    setSelectedId(scenarios[0]?.id || '');
  }, [curriculum.moduleId, scenarios]);

  const scenario = scenarios.find((s) => s.id === selectedId) || scenarios[0];
  const score = Math.round((kendaliEmosi + ikhlasIstighfar + ikhtiarTawakal) / 3);

  const statusInfo =
    score >= 80
      ? {
          label: 'Respon Tangguh & Terarah',
          color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          barColor: '#059669',
          insight:
            'Luar biasa! Kamu mampu mengendalikan diri secara matang, tetap berpikir jernih, dan langsung mengarahkan energi pada solusi nyata sesuai materi.',
        }
      : score >= 50
      ? {
          label: 'Respon Bertahap (Sedang Berproses)',
          color: 'text-amber-800 bg-amber-50 border-amber-200',
          barColor: '#D97706',
          insight:
            'Kamu sudah berupaya mengambil sikap positif, namun konsistensi dan fokus perbaikan masih perlu ditingkatkan. Ikuti langkah solusi di sebelah kiri.',
        }
      : {
          label: 'Reaktif / Kurang Terkendali',
          color: 'text-rose-700 bg-rose-50 border-rose-200',
          barColor: '#E11D48',
          insight:
            'Hati-hati! Respon terburu-buru di awal masalah membuat keputusan kurang tepat. Tarik napas, evaluasi situasi, dan naikkan panel kendali dirimu.',
        };

  if (!scenario) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-bold text-teal-700 mb-1">
              Eksperimen Virtual · {curriculum.meta.topicTitle}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Simulator Respon & Pengambilan Keputusan</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap self-start"
          >
            <span>Uji Pemahaman di Kuis</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        {/* Scenario selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {scenarios.map((sc) => {
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  audioSynth.playClick();
                  setSelectedId(sc.id);
                }}
                className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className={`text-xs font-bold mb-1 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {sc.category}
                </div>
                <div className="font-bold text-sm leading-snug">{sc.title}</div>
              </button>
            );
          })}
        </div>

        {/* Two-Zone Educational Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Stage: Live Visual Gauge & Feedback */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="text-xs font-bold text-sky-700 mb-1">{scenario.pillar}</div>
              <h3 className="font-bold text-xl text-slate-900 mb-2">{scenario.title}</h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{scenario.situation}</p>
            </div>

            {/* Interactive Meter */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-sm text-slate-700">Indeks Ketangguhan & Kesiapan Sikap</span>
                <span className="font-display font-bold text-2xl tabular-nums text-slate-900">{score}%</span>
              </div>

              <div className="w-full h-5 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${score}%`, backgroundColor: statusInfo.barColor }}
                />
              </div>

              <div className={`rounded-xl border p-3.5 text-sm font-semibold ${statusInfo.color}`}>
                <div className="font-bold mb-1">Status: {statusInfo.label}</div>
                <p className="font-normal leading-relaxed">{statusInfo.insight}</p>
              </div>
            </div>

            {/* Actionable Steps */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500">Langkah Solusi Praktis ({scenario.dalil}):</div>
              <ul className="space-y-2">
                {scenario.actionSteps.map((step, i) => (
                  <li key={`${step}-${i}`} className="flex items-start gap-2.5 text-sm text-slate-700 bg-white rounded-xl p-3 border border-slate-200/80">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(() => {
              const simCommentary = resolveQuranCommentary({
                tafsirAlMisbah: scenario.tafsirAlMisbah,
                imamSyafiiOpinion: scenario.imamSyafiiOpinion,
                surahRef: scenario.dalil,
              });
              if (!simCommentary) return null;
              return (
                <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-4 space-y-2.5">
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <i className="fa-solid fa-book-quran text-emerald-700"></i>
                    <span>Kajian Dalil ({scenario.dalil})</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-slate-700">
                    <div className="rounded-xl bg-white border border-emerald-100 p-3">
                      <span className="font-bold text-emerald-800 block mb-0.5">
                        Tafsir Al-Misbah (M. Quraish Shihab):
                      </span>
                      <span>{simCommentary.tafsirAlMisbah}</span>
                    </div>
                    <div className="rounded-xl bg-white border border-amber-200/70 p-3">
                      <span className="font-bold text-amber-900 block mb-0.5">
                        Pendapat Imam Asy-Syafi&apos;i:
                      </span>
                      <span>{simCommentary.imamSyafiiOpinion}</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right Control Deck */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h4 className="font-bold text-lg text-slate-900">Panel Kendali Respon Diri</h4>
                <p className="text-xs text-slate-500">Geser pengatur di bawah untuk melihat dampak perubahan sikapmu</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <label htmlFor="slider-emosi" className="text-slate-700">Kendali Emosi & Fokus Awal</label>
                  <span className="text-emerald-700 tabular-nums">{kendaliEmosi}%</span>
                </div>
                <input
                  id="slider-emosi"
                  type="range"
                  min={0}
                  max={100}
                  value={kendaliEmosi}
                  onChange={(e) => setKendaliEmosi(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-2.5 rounded-lg"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Panik / Reaktif</span>
                  <span>Tenang & Terukur</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <label htmlFor="slider-ikhlas" className="text-slate-700">Komitmen Nilai & Kejujuran</label>
                  <span className="text-sky-700 tabular-nums">{ikhlasIstighfar}%</span>
                </div>
                <input
                  id="slider-ikhlas"
                  type="range"
                  min={0}
                  max={100}
                  value={ikhlasIstighfar}
                  onChange={(e) => setIkhlasIstighfar(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-2.5 rounded-lg"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Mengabaikan Prinsip</span>
                  <span>Berprinsip Kuat</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <label htmlFor="slider-ikhtiar" className="text-slate-700">Ikhtiar Solusi & Kolaborasi</label>
                  <span className="text-amber-700 tabular-nums">{ikhtiarTawakal}%</span>
                </div>
                <input
                  id="slider-ikhtiar"
                  type="range"
                  min={0}
                  max={100}
                  value={ikhtiarTawakal}
                  onChange={(e) => setIkhtiarTawakal(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-2.5 rounded-lg"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Menyerah</span>
                  <span>Pantang Menyerah</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-500">Simulasi Cepat:</div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.playWrong();
                    setKendaliEmosi(20);
                    setIkhlasIstighfar(25);
                    setIkhtiarTawakal(30);
                  }}
                  className="bouncy-btn px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs cursor-pointer border border-rose-200"
                >
                  Respon Reaktif
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioSynth.playCorrect();
                    setKendaliEmosi(92);
                    setIkhlasIstighfar(95);
                    setIkhtiarTawakal(90);
                  }}
                  className="bouncy-btn px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                >
                  Respon Tangguh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
