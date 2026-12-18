import React, { useState, useEffect } from 'react';
import { APPS_SCRIPT_CODE, ReflectionNote } from '../data/learningData';
import { useCurriculum } from '../context/CurriculumContext';
import { audioSynth } from '../utils/audioSynth';
import { QuranAudioButton } from './QuranAudioButton';
import { getCombinedUrlParams } from './TeacherPortal';
import { resolveQuranCommentary } from '../data/tafsirFallback';

export const KesimpulanSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const [checkedCommitments, setCheckedCommitments] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCheckedCommitments({});
  }, [curriculum.moduleId]);

  const {
    quoteRef,
    quoteArabic,
    quoteAudioTracks,
    quoteAyahRefs,
    quoteText,
    quoteTafsirAlMisbah,
    quoteImamSyafii,
    commitments,
  } = curriculum.kesimpulan;
  const quoteCommentary = resolveQuranCommentary({
    tafsirAlMisbah: quoteTafsirAlMisbah,
    imamSyafiiOpinion: quoteImamSyafii,
    ayahRefs: quoteAyahRefs,
    surahRef: quoteRef,
    arabic: quoteArabic,
  });
  const doneCount = Object.values(checkedCommitments).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-emerald-700 mb-1">
              Sintesis Materi · {curriculum.meta.gradeLevel} · {curriculum.meta.subject}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Kesimpulan: {curriculum.meta.topicTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm cursor-pointer self-start"
          >
            <span>Tulis di Papan Refleksi</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {curriculum.tujuan.map((tp) => (
            <div key={tp.number} className="rounded-2xl bg-slate-50 border border-slate-200 p-5 flex gap-4">
              <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-display font-bold flex items-center justify-center shrink-0">
                {tp.number}
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-1">{tp.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tp.desc}</p>
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-emerald-900 text-white p-5 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-700/80 pb-2.5">
              <span className="text-xs font-bold text-emerald-200 inline-flex items-center gap-1.5">
                <i className={`fa-solid ${quoteArabic ? 'fa-book-quran' : 'fa-quote-left'} text-amber-300`}></i>
                <span>{quoteRef}</span>
              </span>
              {quoteArabic && (
                <QuranAudioButton
                  audioId="kesimpulan-quote"
                  arabicText={quoteArabic}
                  tracks={quoteAudioTracks}
                  label="Putar Tartil"
                />
              )}
            </div>
            {quoteArabic && (
              <p className="font-arabic text-2xl text-right leading-relaxed">{quoteArabic}</p>
            )}
            <p className="text-sm text-emerald-100 leading-relaxed">{quoteText}</p>
            {quoteCommentary && (
              <div className="space-y-2 pt-2 border-t border-emerald-700/70 text-xs leading-relaxed">
                <div className="rounded-xl bg-emerald-950/55 border border-emerald-700/70 p-3">
                  <div className="font-bold text-amber-300 mb-0.5">
                    Tafsir Al-Misbah (M. Quraish Shihab)
                  </div>
                  <p className="text-emerald-50">{quoteCommentary.tafsirAlMisbah}</p>
                </div>
                <div className="rounded-xl bg-emerald-950/55 border border-emerald-700/70 p-3">
                  <div className="font-bold text-amber-300 mb-0.5">
                    Pendapat Imam Asy-Syafi&apos;i
                  </div>
                  <p className="text-emerald-50">{quoteCommentary.imamSyafiiOpinion}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Commitment Checklist */}
        <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Checklist Komitmen Harian</h3>
              <p className="text-xs sm:text-sm text-slate-600">Tandai komitmen nyata yang siap kamu amalkan mulai hari ini</p>
            </div>
            <span className="font-bold text-sm text-amber-800 tabular-nums">
              {doneCount} / {commitments.length} Terpilih
            </span>
          </div>

          <div className="space-y-2.5">
            {commitments.map((item, idx) => {
              const checked = !!checkedCommitments[idx];
              return (
                <button
                  key={`${item}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (!checked) audioSynth.playCorrect();
                    else audioSynth.playClick();
                    setCheckedCommitments((prev) => ({ ...prev, [idx]: !checked }));
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-white border-emerald-400 text-emerald-950 shadow-xs'
                      : 'bg-white/70 border-amber-200 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                      checked ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    {checked && <i className="fa-solid fa-check text-xs"></i>}
                  </span>
                  <span className="text-sm font-semibold">{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const STORAGE_NOTES_KEY = 'pai_xii_sabar_reflections_v1';
const STORAGE_GAS_URL_KEY = 'pai_xii_sabar_gas_url_v1';

export const RefleksiSection: React.FC = () => {
  const { curriculum } = useCurriculum();
  const [notes, setNotes] = useState<ReflectionNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return curriculum.refleksi.initialNotes;
  });

  const [gasUrl, setGasUrl] = useState<string>(() => {
    const fromParam = getCombinedUrlParams().get('gas');
    if (fromParam && /^https?:\/\/.+/.test(fromParam.trim())) return fromParam.trim();
    try {
      return localStorage.getItem(STORAGE_GAS_URL_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (!gasUrl && curriculum.isCustom && curriculum.refleksi.initialNotes.length > 0) {
      setNotes(curriculum.refleksi.initialNotes);
    }
  }, [curriculum.moduleId, curriculum.isCustom, curriculum.refleksi.initialNotes, gasUrl]);

  const [name, setName] = useState('');
  const [feeling, setFeeling] = useState('Tenang & Optimis');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<'emerald' | 'amber' | 'sky' | 'rose'>('emerald');
  const [submitting, setSubmitting] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string>('');
  const [showGasConfig, setShowGasConfig] = useState(false);
  const [tempGasUrl, setTempGasUrl] = useState(gasUrl);
  const [copiedGas, setCopiedGas] = useState(false);

  const fetchFromSpreadsheet = async (urlToUse: string) => {
    if (!urlToUse.trim()) return;
    try {
      setSyncMsg('Memuat catatan dari Google Spreadsheet...');
      const res = await fetch(urlToUse.trim());
      const data = await res.json();
      if (data && Array.isArray(data.notes) && data.notes.length > 0) {
        setNotes(data.notes);
        localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(data.notes));
        setSyncMsg('Berhasil tersinkron dengan Google Spreadsheet.');
      } else {
        setSyncMsg('Terhubung ke Spreadsheet (belum ada baris baru, menampilkan catatan awal).');
      }
    } catch {
      setSyncMsg('Tidak dapat menjangkau URL Apps Script; menggunakan penyimpanan lokal peramban.');
    }
  };

  useEffect(() => {
    if (gasUrl) {
      fetchFromSpreadsheet(gasUrl);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      audioSynth.playWrong();
      setSyncMsg('Mohon isi Nama dan Pesan Refleksi terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    audioSynth.playCorrect();

    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNote: ReflectionNote = {
      id: `note-${Date.now()}`,
      name: name.trim(),
      feeling,
      message: message.trim(),
      color,
      timestamp: `Hari ini · ${nowLabel}`,
    };

    const updated = [newNote, ...notes];
    setNotes(updated);
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    if (gasUrl.trim()) {
      try {
        await fetch(gasUrl.trim(), {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newNote),
        });
        setSyncMsg('Refleksi ditempel & dikirim ke Google Spreadsheet!');
      } catch {
        setSyncMsg('Refleksi ditempel di papan (gagal mengirim ke Spreadsheet, periksa URL Apps Script).');
      }
    } else {
      setSyncMsg('Refleksi berhasil ditempel ke papan!');
    }

    setName('');
    setMessage('');
    setSubmitting(false);
  };

  const handleSaveGasUrl = () => {
    audioSynth.playClick();
    const cleaned = tempGasUrl.trim();
    setGasUrl(cleaned);
    try {
      localStorage.setItem(STORAGE_GAS_URL_KEY, cleaned);
    } catch {
      // ignore
    }
    if (cleaned) {
      fetchFromSpreadsheet(cleaned);
    } else {
      setSyncMsg('Mode penyimpanan lokal aktif (URL Spreadsheet dikosongkan).');
    }
    setShowGasConfig(false);
  };

  const noteColors: Record<ReflectionNote['color'], string> = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    amber: 'bg-amber-50 border-amber-200 text-amber-950',
    sky: 'bg-sky-50 border-sky-200 text-sky-950',
    rose: 'bg-rose-50 border-rose-200 text-rose-950',
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-amber-700 mb-1">
              Jurnal Refleksi Digital · {curriculum.meta.topicTitle}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Papan Refleksi Kolaboratif</h2>
          </div>

          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              setShowGasConfig((v) => !v);
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xs cursor-pointer self-start"
          >
            <i className="fa-solid fa-table text-emerald-600"></i>
            <span>{gasUrl ? 'Spreadsheet Terhubung (Ubah)' : 'Hubungkan Google Spreadsheet'}</span>
          </button>
        </div>

        {/* Reflective Guiding Questions */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {curriculum.refleksi.guidingQuestions.map((gq, idx) => (
            <div key={`${gq.title}-${idx}`}>
              <div className="font-bold text-slate-900 mb-1">{gq.title}</div>
              <p className="text-slate-600">{gq.prompt}</p>
            </div>
          ))}
        </div>

        {/* Google Apps Script Config Drawer */}
        {showGasConfig && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-emerald-950">Integrasi Google Spreadsheet & Apps Script</h3>
                <p className="text-xs text-emerald-800">
                  Tempel URL Web App Google Apps Script Anda agar semua sticky note tersimpan otomatis ke Google Sheets kelas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGasConfig(false)}
                className="text-emerald-800 hover:text-emerald-950 cursor-pointer"
                aria-label="Tutup pengaturan Spreadsheet"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={tempGasUrl}
                onChange={(e) => setTempGasUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-emerald-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={handleSaveGasUrl}
                className="bouncy-btn px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                Simpan & Sinkronkan
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Kode Backend Google Apps Script (Code.gs):</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
                    } catch {
                      const ta = document.createElement('textarea');
                      ta.value = APPS_SCRIPT_CODE;
                      ta.style.position = 'fixed';
                      ta.style.opacity = '0';
                      document.body.appendChild(ta);
                      ta.select();
                      document.execCommand('copy');
                      document.body.removeChild(ta);
                    }
                    audioSynth.playCorrect();
                    setCopiedGas(true);
                    setTimeout(() => setCopiedGas(false), 2000);
                  }}
                  className="px-3 py-1 rounded-lg bg-white border border-emerald-300 text-xs font-bold text-emerald-800 cursor-pointer"
                >
                  {copiedGas ? 'Tersalin!' : 'Salin Code.gs'}
                </button>
              </div>
              <pre className="max-h-44 overflow-auto rounded-xl bg-slate-900 text-slate-100 p-3 text-xs leading-relaxed">
                {APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        )}

        {/* Reflection Form + Sticky Notes Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-5 rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Tulis Sticky Note Kamu</h3>

            <div>
              <label htmlFor="ref-name" className="block text-xs font-bold text-slate-700 mb-1">
                Nama Siswa
              </label>
              <input
                id="ref-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Shaka atau Haflasea"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label htmlFor="ref-feeling" className="block text-xs font-bold text-slate-700 mb-1">
                Perasaan / Kesan
              </label>
              <select
                id="ref-feeling"
                value={feeling}
                onChange={(e) => setFeeling(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Tenang & Optimis">Tenang & Optimis</option>
                <option value="Terinspirasi">Terinspirasi</option>
                <option value="Bersyukur & Ikhlas">Bersyukur & Ikhlas</option>
                <option value="Siap Berjuang">Siap Berjuang</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700 mb-1.5">Warna Sticky Note</span>
              <div className="flex gap-2">
                {(['emerald', 'amber', 'sky', 'rose'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      audioSynth.playClick();
                      setColor(c);
                    }}
                    className={`w-9 h-9 rounded-xl border-2 cursor-pointer ${
                      c === 'emerald'
                        ? 'bg-emerald-200 border-emerald-500'
                        : c === 'amber'
                        ? 'bg-amber-200 border-amber-500'
                        : c === 'sky'
                        ? 'bg-sky-200 border-sky-500'
                        : 'bg-rose-200 border-rose-500'
                    } ${color === c ? 'ring-2 ring-slate-900 ring-offset-1' : 'opacity-70'}`}
                    aria-label={`Pilih warna ${c}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ref-msg" className="block text-xs font-bold text-slate-700 mb-1">
                Pesan Refleksi
              </label>
              <textarea
                id="ref-msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan pelajaran berharga dan komitmen sabarmu..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bouncy-btn w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <i className="fa-solid fa-paper-plane"></i>
              <span>{submitting ? 'Mengirim...' : 'Tempel ke Papan Refleksi'}</span>
            </button>

            {syncMsg && <p className="text-xs font-semibold text-emerald-700">{syncMsg}</p>}
          </form>

          {/* Sticky Notes Wall */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className={`rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-3 ${
                  noteColors[note.color] || noteColors.emerald
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold opacity-80">
                    <span>{note.feeling}</span>
                    <span>{note.timestamp}</span>
                  </div>
                  <p className="text-sm leading-relaxed font-medium">&ldquo;{note.message}&rdquo;</p>
                </div>
                <div className="pt-2 border-t border-black/10 flex items-center gap-2 font-bold text-sm">
                  <i className="fa-solid fa-user-pen text-xs opacity-70"></i>
                  <span>{note.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
