import React, { useState, useEffect, useRef } from 'react';
import {
  cleanSignatureOrStamp,
  readFileAsDataUrl,
  InkColorMode,
} from '../utils/signatureCleaner';
import {
  CertAssets,
  CERT_ASSETS_UPDATED_EVENT,
  DEFAULT_CERT_LAYOUT,
  SlotTransform,
  loadCertAssets,
  saveCertAssetsLocal,
  saveAndSyncCertAssets,
} from '../utils/certAssetsStorage';
import { audioSynth } from '../utils/audioSynth';
import { useCurriculum } from '../context/CurriculumContext';
import { loadTeacherCertConfig } from './TeacherPortal';

type AssetSlotKey = 'principalSignature' | 'schoolStamp' | 'teacherSignature';

interface SlotMeta {
  key: AssetSlotKey;
  title: string;
  subtitle: string;
  kind: 'signature' | 'stamp';
  icon: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

const SLOTS: SlotMeta[] = [
  {
    key: 'principalSignature',
    title: 'TTD Kepala Sekolah',
    subtitle: 'Foto kertas putih / scan langsung dibersihkan menjadi transparan.',
    kind: 'signature',
    icon: 'fa-pen-nib',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    accentText: 'text-emerald-800',
  },
  {
    key: 'schoolStamp',
    title: 'Stempel Sekolah',
    subtitle: 'Warna tinta stempel tetap tajam tanpa bayangan atau noda kertas.',
    kind: 'stamp',
    icon: 'fa-stamp',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    accentText: 'text-sky-800',
  },
  {
    key: 'teacherSignature',
    title: 'TTD Guru Pengampu',
    subtitle: 'Otomatis membersihkan bayangan kertas & menebalkan goresan pena.',
    kind: 'signature',
    icon: 'fa-signature',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-200',
    accentText: 'text-amber-800',
  },
];

interface SlotTuning {
  rawDataUrl: string;
  sensitivity: number;
  inkMode: InkColorMode;
}

interface SignatureStampManagerProps {
  compact?: boolean;
}

export const SignatureStampManager: React.FC<SignatureStampManagerProps> = ({ compact = false }) => {
  const { curriculum } = useCurriculum();
  const [assets, setAssets] = useState<CertAssets>(() => loadCertAssets());
  const [tuning, setTuning] = useState<Record<AssetSlotKey, SlotTuning>>({
    principalSignature: { rawDataUrl: '', sensitivity: 58, inkMode: 'original' },
    schoolStamp: { rawDataUrl: '', sensitivity: 62, inkMode: 'original' },
    teacherSignature: { rawDataUrl: '', sensitivity: 58, inkMode: 'original' },
  });
  const [openConfigSlot, setOpenConfigSlot] = useState<AssetSlotKey | null>(null);
  const [processingSlot, setProcessingSlot] = useState<AssetSlotKey | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [dragOverSlot, setDragOverSlot] = useState<AssetSlotKey | null>(null);

  const syncTimerRef = useRef<number | null>(null);
  const fileInputRefs = useRef<Record<AssetSlotKey, HTMLInputElement | null>>({
    principalSignature: null,
    schoolStamp: null,
    teacherSignature: null,
  });

  useEffect(() => {
    const syncLocal = () => {
      setAssets(loadCertAssets());
    };
    window.addEventListener(CERT_ASSETS_UPDATED_EVENT, syncLocal);
    return () => {
      window.removeEventListener(CERT_ASSETS_UPDATED_EVENT, syncLocal);
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  const persistAssets = async (next: CertAssets, successText?: string) => {
    setAssets(next);
    setSyncing(true);
    try {
      const synced = await saveAndSyncCertAssets(next);
      setAssets(synced);
      if (successText) {
        setStatusMsg(successText);
        setTimeout(() => setStatusMsg(''), 3000);
      }
    } finally {
      setSyncing(false);
    }
  };

  const scheduleSyncLayout = (next: CertAssets, msg?: string) => {
    const saved = saveCertAssetsLocal(next);
    setAssets(saved);
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(async () => {
      setSyncing(true);
      try {
        const synced = await saveAndSyncCertAssets(loadCertAssets());
        setAssets(synced);
        if (msg) {
          setStatusMsg(msg);
          setTimeout(() => setStatusMsg(''), 2200);
        }
      } finally {
        setSyncing(false);
      }
    }, 450);
  };

  const updateSlotLayout = (slotKey: AssetSlotKey, patch: Partial<SlotTransform>) => {
    const latest = loadCertAssets();
    const next: CertAssets = {
      ...latest,
      layout: {
        ...latest.layout,
        [slotKey]: {
          ...latest.layout[slotKey],
          ...patch,
        },
      },
    };
    scheduleSyncLayout(next);
  };

  const resetSlotLayout = async (slot: SlotMeta) => {
    audioSynth.playClick();
    const latest = loadCertAssets();
    const next: CertAssets = {
      ...latest,
      layout: {
        ...latest.layout,
        [slot.key]: { ...DEFAULT_CERT_LAYOUT[slot.key] },
      },
    };
    await persistAssets(next, `Posisi & ukuran ${slot.title} dikembalikan ke default.`);
  };

  const processRawAndSave = async (
    slot: SlotMeta,
    rawDataUrl: string,
    sensitivity: number,
    inkMode: InkColorMode,
    msg: string
  ) => {
    setProcessingSlot(slot.key);
    setErrorMsg('');
    try {
      const cleaned = await cleanSignatureOrStamp(rawDataUrl, {
        kind: slot.kind,
        sensitivity,
        inkMode,
      });
      const nextAssets: CertAssets = {
        ...loadCertAssets(),
        [slot.key]: cleaned.dataUrl,
      };
      audioSynth.playCorrect();
      await persistAssets(nextAssets, msg);
    } catch (err: unknown) {
      audioSynth.playWrong();
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membersihkan gambar.');
    } finally {
      setProcessingSlot(null);
    }
  };

  const handleFileSelected = async (slot: SlotMeta, file: File) => {
    if (!file.type.startsWith('image/')) {
      audioSynth.playWrong();
      setErrorMsg('Harap pilih file gambar (PNG, JPG, JPEG, atau WebP).');
      return;
    }

    setProcessingSlot(slot.key);
    setErrorMsg('');
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const currentTune = tuning[slot.key];
      setTuning((prev) => ({
        ...prev,
        [slot.key]: { ...prev[slot.key], rawDataUrl },
      }));
      setOpenConfigSlot(slot.key);
      await processRawAndSave(
        slot,
        rawDataUrl,
        currentTune.sensitivity,
        currentTune.inkMode,
        `${slot.title} otomatis dibersihkan dan langsung terpasang di sertifikat!`
      );
    } catch (err: unknown) {
      audioSynth.playWrong();
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca file gambar.');
      setProcessingSlot(null);
    }
  };

  const handleAdjustSetting = async (
    slot: SlotMeta,
    nextSensitivity: number,
    nextInkMode: InkColorMode
  ) => {
    setTuning((prev) => ({
      ...prev,
      [slot.key]: {
        ...prev[slot.key],
        sensitivity: nextSensitivity,
        inkMode: nextInkMode,
      },
    }));

    const source = tuning[slot.key].rawDataUrl || assets[slot.key];
    if (!source) return;

    await processRawAndSave(
      slot,
      source,
      nextSensitivity,
      nextInkMode,
      `Tampilan ${slot.title} diperbarui.`
    );
  };

  const handleRemoveSlot = async (slot: SlotMeta) => {
    audioSynth.playClick();
    setTuning((prev) => ({
      ...prev,
      [slot.key]: { ...prev[slot.key], rawDataUrl: '' },
    }));
    if (openConfigSlot === slot.key) setOpenConfigSlot(null);
    const nextAssets: CertAssets = {
      ...loadCertAssets(),
      [slot.key]: '',
      layout: {
        ...loadCertAssets().layout,
        [slot.key]: { ...DEFAULT_CERT_LAYOUT[slot.key] },
      },
    };
    await persistAssets(nextAssets, `${slot.title} dihapus dari sertifikat.`);
  };

  const principalLabel =
    loadTeacherCertConfig().principalName || '( ........................................ )';
  const pLayout = assets.layout.principalSignature;
  const sLayout = assets.layout.schoolStamp;
  const tLayout = assets.layout.teacherSignature;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className={`font-bold text-slate-900 ${compact ? 'text-lg' : 'text-xl'}`}>
            Upload & Pengaturan TTD Kepala Sekolah, Guru & Stempel
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Unggah foto/scan TTD dan stempel (otomatis bersih & transparan), lalu atur ukuran, posisi, kemiringan, dan warna tintanya sesuai selera.
          </p>
        </div>

        {(statusMsg || syncing) && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shrink-0">
            <i className={`fa-solid ${syncing ? 'fa-circle-notch fa-spin' : 'fa-circle-check'}`}></i>
            <span>{syncing ? 'Menyimpan...' : statusMsg}</span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs sm:text-sm font-semibold text-rose-800 flex items-center gap-2">
          <i className="fa-solid fa-triangle-exclamation shrink-0"></i>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 3 Upload + Settings Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {SLOTS.map((slot) => {
          const currentImg = assets[slot.key];
          const slotTune = tuning[slot.key];
          const slotLayout = assets.layout[slot.key];
          const isProcessing = processingSlot === slot.key;
          const isDragging = dragOverSlot === slot.key;
          const isConfigOpen = openConfigSlot === slot.key;

          return (
            <div
              key={slot.key}
              className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                isDragging ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-200 bg-white'
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlot(slot.key);
              }}
              onDragLeave={() => setDragOverSlot((prev) => (prev === slot.key ? null : prev))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverSlot(null);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileSelected(slot, file);
              }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-9 h-9 rounded-xl ${slot.accentBg} border ${slot.accentBorder} ${slot.accentText} flex items-center justify-center shrink-0`}
                    >
                      <i className={`fa-solid ${slot.icon}`}></i>
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{slot.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-snug">{slot.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Preview Box on authentic ivory certificate paper */}
                <div
                  onClick={() => fileInputRefs.current[slot.key]?.click()}
                  className="relative h-32 rounded-xl border-2 border-dashed border-[#C59B27]/60 flex items-center justify-center p-3 cursor-pointer overflow-hidden group"
                  style={{
                    background: 'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FCF9F2 75%, #F3EDE0 100%)',
                  }}
                >
                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-2 text-emerald-800 text-xs font-bold">
                      <i className="fa-solid fa-wand-magic-sparkles fa-beat text-xl"></i>
                      <span>Membersihkan latar kertas...</span>
                    </div>
                  ) : currentImg ? (
                    <img
                      src={currentImg}
                      alt={slot.title}
                      className="max-h-24 max-w-full object-contain drop-shadow-[0_1px_1px_rgba(0,0,0,0.06)] transition-transform"
                      style={{
                        transform: `scale(${slotLayout.scale / 100}) rotate(${slotLayout.rotate}deg)`,
                        opacity: slotLayout.opacity / 100,
                      }}
                    />
                  ) : (
                    <div className="text-center space-y-1.5 text-slate-500 group-hover:text-emerald-800 transition-colors">
                      <i className="fa-solid fa-cloud-arrow-up text-2xl"></i>
                      <div className="text-xs font-bold">Klik atau seret gambar ke sini</div>
                      <div className="text-[11px] text-slate-400">JPG, PNG, atau WebP</div>
                    </div>
                  )}

                  {currentImg && !isProcessing && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-emerald-700/90 text-white text-[10px] font-bold">
                      Bersih & Transparan
                    </span>
                  )}
                </div>

                <input
                  ref={(el) => {
                    fileInputRefs.current[slot.key] = el;
                  }}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelected(slot, file);
                    e.target.value = '';
                  }}
                />
              </div>

              {/* Cleanup + Placement Controls when uploaded */}
              <div className="space-y-2.5">
                {currentImg && (
                  <>
                    {/* Pembersih & Warna Tinta */}
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                        <span>Kekuatan Pembersih Latar</span>
                        <span className="tabular-nums text-emerald-700">{slotTune.sensitivity}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={90}
                        step={5}
                        value={slotTune.sensitivity}
                        onChange={(e) =>
                          handleAdjustSetting(slot, Number(e.target.value), slotTune.inkMode)
                        }
                        className="w-full accent-emerald-600 cursor-pointer"
                      />

                      <div className="flex items-center justify-between gap-1.5 pt-0.5">
                        <span className="text-[11px] font-bold text-slate-600">Warna Tinta:</span>
                        <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 gap-0.5">
                          {(slot.kind === 'signature'
                            ? ([
                                { id: 'original', label: 'Asli' },
                                { id: 'black', label: 'Hitam' },
                                { id: 'navy', label: 'Biru' },
                              ] as { id: InkColorMode; label: string }[])
                            : ([
                                { id: 'original', label: 'Asli' },
                                { id: 'blue', label: 'Biru' },
                                { id: 'purple', label: 'Ungu' },
                                { id: 'red', label: 'Merah' },
                              ] as { id: InkColorMode; label: string }[])
                          ).map((mode) => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() =>
                                handleAdjustSetting(slot, slotTune.sensitivity, mode.id)
                              }
                              className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                                slotTune.inkMode === mode.id
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Toggle Pengaturan Posisi & Ukuran */}
                    <button
                      type="button"
                      onClick={() => {
                        audioSynth.playClick();
                        setOpenConfigSlot(isConfigOpen ? null : slot.key);
                      }}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-between cursor-pointer transition-colors ${
                        isConfigOpen
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <i className="fa-solid fa-sliders"></i>
                        <span>Atur Ukuran & Posisi</span>
                      </span>
                      <i className={`fa-solid ${isConfigOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                    </button>

                    {isConfigOpen && (
                      <div className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-3 space-y-2.5 text-[11px]">
                        <div>
                          <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                            <span>Ukuran</span>
                            <span className="tabular-nums text-emerald-700">{slotLayout.scale}%</span>
                          </div>
                          <input
                            type="range"
                            min={60}
                            max={160}
                            step={5}
                            value={slotLayout.scale}
                            onChange={(e) =>
                              updateSlotLayout(slot.key, { scale: Number(e.target.value) })
                            }
                            className="w-full accent-emerald-600 cursor-pointer"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                              <span>Kiri / Kanan</span>
                              <span className="tabular-nums text-emerald-700">
                                {slotLayout.offsetX > 0 ? `+${slotLayout.offsetX}` : slotLayout.offsetX}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={-45}
                              max={45}
                              step={2}
                              value={slotLayout.offsetX}
                              onChange={(e) =>
                                updateSlotLayout(slot.key, { offsetX: Number(e.target.value) })
                              }
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                              <span>Atas / Bawah</span>
                              <span className="tabular-nums text-emerald-700">
                                {slotLayout.offsetY > 0 ? `+${slotLayout.offsetY}` : slotLayout.offsetY}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={-28}
                              max={28}
                              step={2}
                              value={slotLayout.offsetY}
                              onChange={(e) =>
                                updateSlotLayout(slot.key, { offsetY: Number(e.target.value) })
                              }
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                          </div>
                        </div>

                        {slot.kind === 'stamp' && (
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                                <span>Rotasi</span>
                                <span className="tabular-nums text-emerald-700">
                                  {slotLayout.rotate}°
                                </span>
                              </div>
                              <input
                                type="range"
                                min={-25}
                                max={25}
                                step={1}
                                value={slotLayout.rotate}
                                onChange={(e) =>
                                  updateSlotLayout(slot.key, { rotate: Number(e.target.value) })
                                }
                                className="w-full accent-emerald-600 cursor-pointer"
                              />
                            </div>

                            <div>
                              <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                                <span>Ketebalan Tinta</span>
                                <span className="tabular-nums text-emerald-700">
                                  {slotLayout.opacity}%
                                </span>
                              </div>
                              <input
                                type="range"
                                min={40}
                                max={100}
                                step={5}
                                value={slotLayout.opacity}
                                onChange={(e) =>
                                  updateSlotLayout(slot.key, { opacity: Number(e.target.value) })
                                }
                                className="w-full accent-emerald-600 cursor-pointer"
                              />
                            </div>
                          </div>
                        )}

                        <div className="pt-0.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => resetSlotLayout(slot)}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <i className="fa-solid fa-rotate-left"></i>
                            <span>Reset Posisi</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      audioSynth.playClick();
                      fileInputRefs.current[slot.key]?.click();
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <i className="fa-solid fa-upload"></i>
                    <span>{currentImg ? 'Ganti Gambar' : 'Pilih Gambar'}</span>
                  </button>

                  {currentImg && (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleRemoveSlot(slot)}
                      className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Combined Certificate Footer Preview */}
      {!compact && (
        <div
          className="rounded-2xl border-2 border-[#C59B27] p-5 sm:p-6 space-y-2"
          style={{
            background: 'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FCF9F2 75%, #F3EDE0 100%)',
          }}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center pb-2">
            Pratinjau Posisi TTD & Stempel di Bagian Bawah Sertifikat
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 items-end gap-6 text-center max-w-3xl mx-auto">
            <div>
              <div className="text-xs text-slate-600">Mengetahui,</div>
              <div className="text-xs font-semibold text-slate-700">
                Kepala {curriculum.meta.schoolName}
              </div>
              <div className="relative h-16 flex items-center justify-center my-1">
                {assets.schoolStamp && (
                  <img
                    src={assets.schoolStamp}
                    alt="Stempel Sekolah"
                    className="absolute -left-2 sm:left-2 top-0 w-16 h-16 object-contain pointer-events-none"
                    style={{
                      transform: `translate(${sLayout.offsetX}px, ${sLayout.offsetY}px) rotate(${sLayout.rotate}deg) scale(${sLayout.scale / 100})`,
                      opacity: sLayout.opacity / 100,
                    }}
                  />
                )}
                {assets.principalSignature && (
                  <img
                    src={assets.principalSignature}
                    alt="TTD Kepala Sekolah"
                    className="relative z-10 max-h-14 max-w-[160px] object-contain"
                    style={{
                      transform: `translate(${pLayout.offsetX}px, ${pLayout.offsetY}px) scale(${pLayout.scale / 100})`,
                    }}
                  />
                )}
              </div>
              <div
                className="text-base font-bold text-slate-900"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {principalLabel}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-lg bg-white border-2 border-[#C59B27] flex items-center justify-center text-[#0D3B2E]">
                <i className="fa-solid fa-qrcode text-3xl"></i>
              </div>
              <span className="text-[9px] font-bold tracking-widest uppercase text-[#0D3B2E] mt-1">
                Verifikasi Digital
              </span>
            </div>

            <div>
              <div className="text-xs text-slate-600">Kuala Mandor B, 9 Desember 2026</div>
              <div className="text-xs font-semibold text-slate-700">
                Guru Pengampu {curriculum.meta.subject}
              </div>
              <div className="relative h-16 flex items-center justify-center my-1">
                {assets.teacherSignature && (
                  <img
                    src={assets.teacherSignature}
                    alt="TTD Guru"
                    className="max-h-14 max-w-[160px] object-contain"
                    style={{
                      transform: `translate(${tLayout.offsetX}px, ${tLayout.offsetY}px) scale(${tLayout.scale / 100})`,
                    }}
                  />
                )}
              </div>
              <div
                className="text-base font-bold text-slate-900"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {curriculum.meta.teacherName}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
