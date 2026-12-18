import React, { useState, useMemo, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { SortGameItem } from '../data/learningData';
import { useCurriculum } from '../context/CurriculumContext';
import { audioSynth } from '../utils/audioSynth';
import { loadTeacherCertConfig, getCombinedUrlParams } from './TeacherPortal';
import {
  cleanSignatureOrStamp,
  readFileAsDataUrl,
  InkColorMode,
} from '../utils/signatureCleaner';
import {
  CertAssets,
  CertAssetsLayout,
  CERT_ASSETS_UPDATED_EVENT,
  DEFAULT_CERT_LAYOUT,
  SlotTransform,
  loadCertAssets,
  saveCertAssetsLocal,
  saveAndSyncCertAssets,
} from '../utils/certAssetsStorage';
import { SignatureStampManager } from './SignatureStampManager';

type AssetSlotKey = 'principalSignature' | 'schoolStamp' | 'teacherSignature';

type LevelKey = 'mudah' | 'sedang' | 'sulit';

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  centerX: number,
  centerY: number,
  maxW: number,
  maxH: number,
  alpha = 1,
  scalePct = 100,
  offsetX = 0,
  offsetY = 0,
  rotateDeg = 0
) {
  const ratio = Math.min(maxW / (img.width || 1), maxH / (img.height || 1));
  const scaleFactor = scalePct / 100;
  const drawW = (img.width || 1) * ratio * scaleFactor;
  const drawH = (img.height || 1) * ratio * scaleFactor;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(centerX + offsetX * 1.4, centerY + offsetY * 1.4);
  if (rotateDeg !== 0) {
    ctx.rotate((rotateDeg * Math.PI) / 180);
  }
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

interface CertificateCardProps {
  studentName: string;
  studentClass: string;
  certificateNumber?: string;
  principalName?: string;
  schoolName?: string;
  subject?: string;
  topicTitle?: string;
  teacherName?: string;
  principalSignature?: string;
  schoolStamp?: string;
  teacherSignature?: string;
  assetLayout?: CertAssetsLayout;
  levelTitle: string;
  score: number;
  predikat: string;
  quote: string;
  isSample?: boolean;
}

const CertificateCard: React.FC<CertificateCardProps> = ({
  studentName,
  studentClass,
  certificateNumber = '421.3/001/PAI-XII/SMAN2-KMB/2026',
  principalName = '( ........................................ )',
  schoolName = 'SMAN 2 Kuala Mandor B',
  subject = 'Pendidikan Agama Islam',
  topicTitle = 'Sabar dalam Menghadapi Ujian dan Cobaan',
  teacherName = 'Yahya, S.Pd.I.',
  principalSignature = '',
  schoolStamp = '',
  teacherSignature = '',
  assetLayout = DEFAULT_CERT_LAYOUT,
  levelTitle,
  score,
  predikat,
  quote,
  isSample = false,
}) => {
  const pLayout = assetLayout.principalSignature;
  const sLayout = assetLayout.schoolStamp;
  const tLayout = assetLayout.teacherSignature;

  const [editMode, setEditMode] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<AssetSlotKey>('schoolStamp');
  const [tuning, setTuning] = useState<
    Record<AssetSlotKey, { rawDataUrl: string; sensitivity: number; inkMode: InkColorMode }>
  >({
    principalSignature: { rawDataUrl: '', sensitivity: 58, inkMode: 'original' },
    schoolStamp: { rawDataUrl: '', sensitivity: 62, inkMode: 'original' },
    teacherSignature: { rawDataUrl: '', sensitivity: 58, inkMode: 'original' },
  });
  const [processingSlot, setProcessingSlot] = useState<AssetSlotKey | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [editError, setEditError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    slot: AssetSlotKey;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  const syncServerDebounced = () => {
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(async () => {
      setSyncing(true);
      try {
        await saveAndSyncCertAssets(loadCertAssets());
      } finally {
        setSyncing(false);
      }
    }, 450);
  };

  const updateSlotTransform = (slotKey: AssetSlotKey, patch: Partial<SlotTransform>) => {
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
    saveCertAssetsLocal(next);
    syncServerDebounced();
  };

  const handleUploadSlotFile = async (slotKey: AssetSlotKey, file: File) => {
    if (!file.type.startsWith('image/')) {
      audioSynth.playWrong();
      setEditError('Harap pilih gambar berformat PNG, JPG, JPEG, atau WebP.');
      return;
    }
    setProcessingSlot(slotKey);
    setEditError('');
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const cur = tuning[slotKey];
      setTuning((prev) => ({
        ...prev,
        [slotKey]: { ...prev[slotKey], rawDataUrl },
      }));
      const cleaned = await cleanSignatureOrStamp(rawDataUrl, {
        kind: slotKey === 'schoolStamp' ? 'stamp' : 'signature',
        sensitivity: cur.sensitivity,
        inkMode: cur.inkMode,
      });
      const latest = loadCertAssets();
      const next: CertAssets = {
        ...latest,
        [slotKey]: cleaned.dataUrl,
      };
      audioSynth.playCorrect();
      setSyncing(true);
      try {
        await saveAndSyncCertAssets(next);
      } finally {
        setSyncing(false);
      }
    } catch (err: unknown) {
      audioSynth.playWrong();
      setEditError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    } finally {
      setProcessingSlot(null);
    }
  };

  const handleReCleanSlot = async (
    slotKey: AssetSlotKey,
    nextSens: number,
    nextInk: InkColorMode
  ) => {
    setTuning((prev) => ({
      ...prev,
      [slotKey]: { ...prev[slotKey], sensitivity: nextSens, inkMode: nextInk },
    }));
    const latest = loadCertAssets();
    const source = tuning[slotKey].rawDataUrl || latest[slotKey];
    if (!source) return;
    setProcessingSlot(slotKey);
    setEditError('');
    try {
      const cleaned = await cleanSignatureOrStamp(source, {
        kind: slotKey === 'schoolStamp' ? 'stamp' : 'signature',
        sensitivity: nextSens,
        inkMode: nextInk,
      });
      const updated: CertAssets = {
        ...loadCertAssets(),
        [slotKey]: cleaned.dataUrl,
      };
      saveCertAssetsLocal(updated);
      syncServerDebounced();
    } catch (err: unknown) {
      setEditError(err instanceof Error ? err.message : 'Gagal membersihkan gambar.');
    } finally {
      setProcessingSlot(null);
    }
  };

  const handleClearSlot = async (slotKey: AssetSlotKey) => {
    audioSynth.playClick();
    setTuning((prev) => ({
      ...prev,
      [slotKey]: { ...prev[slotKey], rawDataUrl: '' },
    }));
    const latest = loadCertAssets();
    const next: CertAssets = {
      ...latest,
      [slotKey]: '',
      layout: {
        ...latest.layout,
        [slotKey]: { ...DEFAULT_CERT_LAYOUT[slotKey] },
      },
    };
    setSyncing(true);
    try {
      await saveAndSyncCertAssets(next);
    } finally {
      setSyncing(false);
    }
  };

  const handleResetSlotPosition = async (slotKey: AssetSlotKey) => {
    audioSynth.playClick();
    const latest = loadCertAssets();
    const next: CertAssets = {
      ...latest,
      layout: {
        ...latest.layout,
        [slotKey]: { ...DEFAULT_CERT_LAYOUT[slotKey] },
      },
    };
    setSyncing(true);
    try {
      await saveAndSyncCertAssets(next);
    } finally {
      setSyncing(false);
    }
  };

  const startDragSlot = (
    slotKey: AssetSlotKey,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (!editMode) return;
    e.stopPropagation();
    setSelectedSlot(slotKey);
    const currentTransform = assetLayout[slotKey];
    dragRef.current = {
      slot: slotKey,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: currentTransform.offsetX,
      origOffsetY: currentTransform.offsetY,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const moveDragSlot = (e: React.PointerEvent<HTMLElement>) => {
    if (!editMode || !dragRef.current) return;
    const dx = Math.round(e.clientX - dragRef.current.startX);
    const dy = Math.round(e.clientY - dragRef.current.startY);
    const clampedX = Math.max(-45, Math.min(45, dragRef.current.origOffsetX + dx));
    const clampedY = Math.max(-28, Math.min(28, dragRef.current.origOffsetY + dy));
    updateSlotTransform(dragRef.current.slot, {
      offsetX: clampedX,
      offsetY: clampedY,
    });
  };

  const endDragSlot = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const slotImages: Record<AssetSlotKey, string> = {
    principalSignature,
    schoolStamp,
    teacherSignature,
  };
  const slotLabels: Record<AssetSlotKey, string> = {
    principalSignature: 'TTD Kepala Sekolah',
    schoolStamp: 'Stempel Sekolah',
    teacherSignature: 'TTD Guru Pengampu',
  };

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const qrMatrix = useMemo(() => {
    const payload = [
      `SERTIFIKAT ${subject.toUpperCase()} - ${schoolName.toUpperCase()}`,
      `Materi: ${topicTitle}`,
      `No: ${certificateNumber}`,
      `Nama: ${studentName}`,
      `Kelas: ${studentClass}`,
      `Level: ${levelTitle}`,
      `Skor: ${score}/100 (${predikat})`,
      `Guru: ${teacherName}`,
      `Tanggal: ${todayFormatted}`,
    ].join('\n');
    try {
      const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
      const size = qr.modules.size;
      const cells: boolean[][] = [];
      for (let r = 0; r < size; r++) {
        const row: boolean[] = [];
        for (let c = 0; c < size; c++) {
          row.push(Boolean(qr.modules.get(r, c)));
        }
        cells.push(row);
      }
      return { size, cells };
    } catch {
      return null;
    }
  }, [certificateNumber, studentName, studentClass, levelTitle, score, predikat, todayFormatted, subject, schoolName, topicTitle, teacherName]);

  const downloadCertificatePng = async () => {
    audioSynth.playClick();
    const [principalImg, stampImg, teacherImg] = await Promise.all([
      loadCanvasImage(principalSignature),
      loadCanvasImage(schoolStamp),
      loadCanvasImage(teacherSignature),
    ]);

    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm ivory silk background with subtle radial vignette
    const bg = ctx.createRadialGradient(800, 520, 120, 800, 560, 960);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.65, '#FCF9F2');
    bg.addColorStop(1, '#F3EDE0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1600, 1120);

    // Outer deep emerald frame
    ctx.strokeStyle = '#0D3B2E';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 1528, 1048);

    // Champagne gold double inner frame
    ctx.strokeStyle = '#C59B27';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 1488, 1008);

    ctx.strokeStyle = 'rgba(197, 155, 39, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(68, 68, 1464, 984);

    // Corner ornamental brackets
    const corners: [number, number, number, number][] = [
      [68, 68, 1, 1],
      [1532, 68, -1, 1],
      [68, 1052, 1, -1],
      [1532, 1052, -1, -1],
    ];
    ctx.strokeStyle = '#0D3B2E';
    ctx.lineWidth = 3;
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * 58);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * 58, cy);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx + dx * 18, cy + dy * 18, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#C59B27';
      ctx.fill();
    });

    ctx.textAlign = 'center';

    // Top Gold Crest Circle
    ctx.beginPath();
    ctx.arc(800, 142, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#0D3B2E';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#C59B27';
    ctx.stroke();
    ctx.fillStyle = '#F5E29F';
    ctx.font = '700 22px Cinzel, Georgia, serif';
    ctx.fillText('XII', 800, 150);

    // Institution Header
    ctx.fillStyle = '#0D3B2E';
    ctx.font = '700 20px Cinzel, Georgia, serif';
    ctx.fillText(`${schoolName.toUpperCase()}  ·  ${subject.toUpperCase()}`, 800, 212);

    // Main Certificate Title
    ctx.fillStyle = '#0A281F';
    ctx.font = '700 58px Cinzel, Georgia, serif';
    ctx.fillText('SERTIFIKAT', 800, 282);

    // Certificate Number directly under SERTIFIKAT
    ctx.fillStyle = '#475569';
    ctx.font = '700 17px Nunito, sans-serif';
    ctx.fillText(`Nomor Sertifikat: ${certificateNumber}`, 800, 316);

    // Ornamental divider
    ctx.strokeStyle = '#C59B27';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(540, 336);
    ctx.lineTo(1060, 336);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Diberikan dengan penuh kehormatan kepada', 800, 382);

    // Recipient Name
    ctx.fillStyle = '#0D3B2E';
    ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(studentName, 800, 444);

    // Subtle gold underline
    const uGrad = ctx.createLinearGradient(440, 470, 1160, 470);
    uGrad.addColorStop(0, 'rgba(197,155,39,0)');
    uGrad.addColorStop(0.5, '#C59B27');
    uGrad.addColorStop(1, 'rgba(197,155,39,0)');
    ctx.strokeStyle = uGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(440, 470);
    ctx.lineTo(1160, 470);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '600 22px Nunito, sans-serif';
    ctx.fillText(studentClass, 800, 510);

    ctx.fillStyle = '#334155';
    ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`Telah menyelesaikan evaluasi pembelajaran ${subject} materi ${topicTitle}`, 800, 550);

    // Architectural Hairline Ledger
    ctx.strokeStyle = 'rgba(197, 155, 39, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, 594);
    ctx.lineTo(1380, 594);
    ctx.moveTo(220, 722);
    ctx.lineTo(1380, 722);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '700 16px Cinzel, Georgia, serif';
    ctx.fillText('LEVEL EVALUASI', 410, 634);
    ctx.fillText('SKOR CAPAIAN', 800, 634);
    ctx.fillText('PREDIKAT', 1190, 634);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(levelTitle, 410, 684);

    ctx.fillStyle = '#0D3B2E';
    ctx.font = '700 44px Cinzel, Georgia, serif';
    ctx.fillText(`${score} / 100`, 800, 690);

    ctx.fillStyle = '#9A6E12';
    ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(predikat, 1190, 684);

    // Quote
    ctx.fillStyle = '#334155';
    ctx.font = 'italic 23px "Cormorant Garamond", Georgia, serif';
    const words = `"${quote}"`.split(' ');
    let line = '';
    let y = 782;
    words.forEach((w) => {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > 1100) {
        ctx.fillText(line.trim(), 800, y);
        line = w + ' ';
        y += 32;
      } else {
        line = test;
      }
    });
    if (line.trim()) ctx.fillText(line.trim(), 800, y);

    // Signature Left (Principal + Stamp)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#475569';
    ctx.font = '600 17px Nunito, sans-serif';
    ctx.fillText('Mengetahui,', 325, 846);
    ctx.fillText(`Kepala ${schoolName}`, 325, 872);
    if (stampImg) {
      drawFittedImage(
        ctx,
        stampImg,
        245,
        922,
        128,
        128,
        sLayout.opacity / 100,
        sLayout.scale,
        sLayout.offsetX,
        sLayout.offsetY,
        sLayout.rotate
      );
    }
    if (principalImg) {
      drawFittedImage(
        ctx,
        principalImg,
        325,
        924,
        220,
        84,
        1,
        pLayout.scale,
        pLayout.offsetX,
        pLayout.offsetY,
        0
      );
    }
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(principalName, 325, 988);

    // Verification QR Barcode Center (between Principal & Teacher signatures)
    if (qrMatrix) {
      const boxSize = 132;
      const boxX = 800 - boxSize / 2;
      const boxY = 852;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(boxX, boxY, boxSize, boxSize);
      ctx.strokeStyle = '#C59B27';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(boxX, boxY, boxSize, boxSize);

      const pad = 10;
      const innerSize = boxSize - pad * 2;
      const cellSize = innerSize / qrMatrix.size;
      ctx.fillStyle = '#0D3B2E';
      for (let r = 0; r < qrMatrix.size; r++) {
        for (let c = 0; c < qrMatrix.size; c++) {
          if (qrMatrix.cells[r][c]) {
            ctx.fillRect(
              boxX + pad + c * cellSize,
              boxY + pad + r * cellSize,
              Math.ceil(cellSize),
              Math.ceil(cellSize)
            );
          }
        }
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#0D3B2E';
      ctx.font = '700 11px Nunito, sans-serif';
      ctx.fillText('VERIFIKASI DIGITAL', 800, 1004);
    }

    // Signature Right (Centered column with location & date above title)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#475569';
    ctx.font = '600 17px Nunito, sans-serif';
    ctx.fillText(`Kuala Mandor B, ${todayFormatted}`, 1275, 846);
    ctx.fillText(`Guru Pengampu ${subject}`, 1275, 872);
    if (teacherImg) {
      drawFittedImage(
        ctx,
        teacherImg,
        1275,
        924,
        220,
        84,
        1,
        tLayout.scale,
        tLayout.offsetX,
        tLayout.offsetY,
        0
      );
    }
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(teacherName, 1275, 988);

    const link = document.createElement('a');
    link.download = `Sertifikat-${studentName.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-4">
      <div className="max-w-4xl mx-auto rounded-xl bg-[#0D3B2E] p-2 sm:p-3 shadow-lg">
        <div
          className="relative rounded-lg border-2 border-[#C59B27] p-2 sm:p-3"
          style={{
            background: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #FCF9F2 68%, #F4EEE1 100%)',
          }}
        >
          <div className="relative border border-[#C59B27]/45 px-6 py-8 sm:px-14 sm:py-11">
            {/* Corner Geometric Flourishes */}
            <svg className="absolute top-2.5 left-2.5 w-9 h-9 text-[#0D3B2E]" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M2 38V6C2 3.79 3.79 2 6 2H38" stroke="currentColor" strokeWidth="2.2" />
              <path d="M9 26V11C9 9.9 9.9 9 11 9H26" stroke="#C59B27" strokeWidth="1.5" />
              <circle cx="14" cy="14" r="2.2" fill="#C59B27" />
            </svg>
            <svg className="absolute top-2.5 right-2.5 w-9 h-9 text-[#0D3B2E]" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M38 38V6C38 3.79 36.21 2 34 2H2" stroke="currentColor" strokeWidth="2.2" />
              <path d="M31 26V11C31 9.9 30.1 9 29 9H14" stroke="#C59B27" strokeWidth="1.5" />
              <circle cx="26" cy="14" r="2.2" fill="#C59B27" />
            </svg>
            <svg className="absolute bottom-2.5 left-2.5 w-9 h-9 text-[#0D3B2E]" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M2 2V34C2 36.21 3.79 38 6 38H38" stroke="currentColor" strokeWidth="2.2" />
              <path d="M9 14V29C9 30.1 9.9 31 11 31H26" stroke="#C59B27" strokeWidth="1.5" />
              <circle cx="14" cy="26" r="2.2" fill="#C59B27" />
            </svg>
            <svg className="absolute bottom-2.5 right-2.5 w-9 h-9 text-[#0D3B2E]" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M38 2V34C38 36.21 36.21 38 34 38H2" stroke="currentColor" strokeWidth="2.2" />
              <path d="M31 14V29C31 30.1 30.1 31 29 31H14" stroke="#C59B27" strokeWidth="1.5" />
              <circle cx="26" cy="26" r="2.2" fill="#C59B27" />
            </svg>

            <div className="text-center space-y-6">
              {/* Top Bespoke Laurel & Crescent Crest */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-center gap-4">
                  <span className="hidden sm:block h-px w-20 bg-gradient-to-r from-transparent to-[#C59B27]"></span>
                <svg className="w-16 h-16 shrink-0" viewBox="0 0 72 72" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="goldCrestGrad" x1="0" y1="0" x2="72" y2="72" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F5E29F" />
                      <stop offset="50%" stopColor="#C59B27" />
                      <stop offset="100%" stopColor="#8C6812" />
                    </linearGradient>
                  </defs>
                  <circle cx="36" cy="36" r="30" fill="#0D3B2E" stroke="url(#goldCrestGrad)" strokeWidth="3" />
                  <circle cx="36" cy="36" r="24" stroke="url(#goldCrestGrad)" strokeWidth="1" strokeDasharray="3 3" />
                  <path
                    d="M41.5 23.5C35.2 24.1 30.5 29.4 30.5 35.8C30.5 42.2 35.2 47.5 41.5 48.1C34.2 49.4 26.8 44.1 25.7 36.4C24.6 28.7 30.5 22 38.2 22.3C39.3 22.3 40.4 22.8 41.5 23.5Z"
                    fill="url(#goldCrestGrad)"
                  />
                  <polygon
                    points="45,27 46.5,30.5 50.2,30.8 47.4,33.3 48.2,37 45,35 41.8,37 42.6,33.3 39.8,30.8 43.5,30.5"
                    fill="url(#goldCrestGrad)"
                  />
                </svg>
                  <span className="hidden sm:block h-px w-20 bg-gradient-to-l from-transparent to-[#C59B27]"></span>
                </div>

              <div
                className="text-[11px] sm:text-xs font-bold tracking-[0.24em] uppercase text-[#0D3B2E]"
                style={{ fontFamily: "'Cinzel', Georgia, serif" }}
              >
                {schoolName} · {subject}
              </div>

              <h2
                className="text-2xl sm:text-4xl font-bold text-[#0A281F] tracking-[0.12em]"
                style={{ fontFamily: "'Cinzel', Georgia, serif" }}
              >
                SERTIFIKAT
              </h2>

              <p className="text-xs sm:text-sm tabular-nums tracking-wide text-slate-600">
                <span className="font-semibold text-slate-500">Nomor Sertifikat: </span>
                <span className="font-bold text-[#0D3B2E]">{certificateNumber}</span>
              </p>

              <div className="flex items-center justify-center gap-2 pt-0.5">
                <span className="w-12 h-px bg-[#C59B27]/70"></span>
                <span className="w-2 h-2 rotate-45 bg-[#C59B27]"></span>
                <span className="w-12 h-px bg-[#C59B27]/70"></span>
              </div>
            </div>

            {/* Recipient Block */}
            <div className="space-y-1.5 py-1">
              <p
                className="text-base sm:text-lg italic text-slate-600"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Diberikan dengan penuh kehormatan kepada
              </p>
              <div
                className="text-3xl sm:text-5xl font-bold text-[#0D3B2E] px-4 leading-tight [text-wrap:balance]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {studentName}
              </div>
              <div className="mx-auto max-w-md h-px bg-gradient-to-r from-transparent via-[#C59B27]/80 to-transparent"></div>
              <p className="text-xs sm:text-sm font-bold tracking-wide text-slate-600 pt-1">{studentClass}</p>
              <p
                className="text-sm sm:text-base text-slate-700 max-w-xl mx-auto leading-relaxed"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Telah menyelesaikan evaluasi pembelajaran {subject} materi{' '}
                <strong className="text-[#0D3B2E] font-semibold">{topicTitle}</strong>
              </p>
            </div>

            {/* Engraved Hairline Honor Ledger */}
            <div className="border-y border-[#C59B27]/60 py-4 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#C59B27]/40">
              <div className="py-2 sm:py-1 px-4">
                <div
                  className="text-[10px] font-bold tracking-[0.18em] uppercase text-slate-500 mb-1"
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                >
                  Level Evaluasi
                </div>
                <div
                  className="font-bold text-slate-900 text-lg"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {levelTitle}
                </div>
              </div>
              <div className="py-2 sm:py-1 px-4">
                <div
                  className="text-[10px] font-bold tracking-[0.18em] uppercase text-slate-500 mb-1"
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                >
                  Skor Capaian
                </div>
                <div
                  className="font-bold text-3xl text-[#0D3B2E] tabular-nums leading-none"
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                >
                  {score} <span className="text-sm font-sans font-semibold text-slate-400">/ 100</span>
                </div>
              </div>
              <div className="py-2 sm:py-1 px-4">
                <div
                  className="text-[10px] font-bold tracking-[0.18em] uppercase text-slate-500 mb-1"
                  style={{ fontFamily: "'Cinzel', Georgia, serif" }}
                >
                  Predikat
                </div>
                <div
                  className="font-bold text-[#9A6E12] text-lg"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {predikat}
                </div>
              </div>
            </div>

            {/* Motivational Quote */}
            <p
              className="text-base sm:text-lg text-slate-700 italic leading-relaxed max-w-2xl mx-auto"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              &ldquo;{quote}&rdquo;
            </p>

            {/* Formal Footer: Principal Signature + Stamp · Verification Barcode · Teacher Signature */}
            <div className="pt-3 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-6 text-center">
              <div className="text-center md:justify-self-start">
                <div className="text-xs text-slate-600 md:whitespace-nowrap">Mengetahui,</div>
                <div className="text-xs font-semibold text-slate-700 mt-0.5 md:whitespace-nowrap">
                  Kepala {schoolName}
                </div>
                <div className="relative h-14 sm:h-16 flex items-center justify-center my-1">
                  {schoolStamp ? (
                    <img
                      src={schoolStamp}
                      alt="Stempel Sekolah"
                      draggable={false}
                      onPointerDown={(e) => startDragSlot('schoolStamp', e)}
                      onPointerMove={moveDragSlot}
                      onPointerUp={endDragSlot}
                      onPointerCancel={endDragSlot}
                      className={`absolute -left-5 sm:-left-6 -top-1 w-16 h-16 sm:w-20 sm:h-20 object-contain select-none ${
                        editMode
                          ? `cursor-grab active:cursor-grabbing touch-none rounded-lg ${
                              selectedSlot === 'schoolStamp'
                                ? 'ring-2 ring-emerald-500 bg-emerald-500/5'
                                : 'ring-1 ring-dashed ring-slate-400/60'
                            }`
                          : 'pointer-events-none'
                      }`}
                      style={{
                        transform: `translate(${sLayout.offsetX}px, ${sLayout.offsetY}px) rotate(${sLayout.rotate}deg) scale(${sLayout.scale / 100})`,
                        opacity: sLayout.opacity / 100,
                      }}
                    />
                  ) : editMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlot('schoolStamp');
                        fileInputRef.current?.click();
                      }}
                      className={`absolute -left-5 sm:-left-6 top-1 px-2 py-1 rounded-md border border-dashed text-[10px] font-bold cursor-pointer z-20 ${
                        selectedSlot === 'schoolStamp'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white/90 border-slate-400 text-slate-600'
                      }`}
                    >
                      + Stempel
                    </button>
                  ) : null}

                  {principalSignature ? (
                    <img
                      src={principalSignature}
                      alt="TTD Kepala Sekolah"
                      draggable={false}
                      onPointerDown={(e) => startDragSlot('principalSignature', e)}
                      onPointerMove={moveDragSlot}
                      onPointerUp={endDragSlot}
                      onPointerCancel={endDragSlot}
                      className={`relative z-10 max-h-14 sm:max-h-16 max-w-[165px] object-contain select-none ${
                        editMode
                          ? `cursor-grab active:cursor-grabbing touch-none rounded-lg ${
                              selectedSlot === 'principalSignature'
                                ? 'ring-2 ring-emerald-500 bg-emerald-500/5'
                                : 'ring-1 ring-dashed ring-slate-400/60'
                            }`
                          : ''
                      }`}
                      style={{
                        transform: `translate(${pLayout.offsetX}px, ${pLayout.offsetY}px) scale(${pLayout.scale / 100})`,
                      }}
                    />
                  ) : editMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlot('principalSignature');
                        fileInputRef.current?.click();
                      }}
                      className={`relative z-10 px-2.5 py-1 rounded-md border border-dashed text-[10px] font-bold cursor-pointer ${
                        selectedSlot === 'principalSignature'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white/90 border-slate-400 text-slate-600'
                      }`}
                    >
                      + TTD Kepsek
                    </button>
                  ) : null}
                </div>
                <div
                  className="text-lg sm:text-xl font-bold text-slate-900 md:whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {principalName}
                </div>
              </div>

              {/* Verification QR Barcode between Principal & Teacher signatures */}
              <div className="flex flex-col items-center justify-center gap-1.5">
                {qrMatrix && (
                  <div className="p-2 rounded-lg bg-white border-2 border-[#C59B27] shadow-xs">
                    <svg
                      className="w-20 h-20 sm:w-24 sm:h-24 block"
                      viewBox={`0 0 ${qrMatrix.size} ${qrMatrix.size}`}
                      shapeRendering="crispEdges"
                      role="img"
                      aria-label={`Barcode verifikasi sertifikat ${studentName}`}
                    >
                      <rect width={qrMatrix.size} height={qrMatrix.size} fill="#FFFFFF" />
                      {qrMatrix.cells.map((row, r) =>
                        row.map((filled, c) =>
                          filled ? (
                            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0D3B2E" />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                )}
                <span className="text-[9px] font-bold tracking-[0.14em] uppercase text-[#0D3B2E]">
                  Verifikasi Digital
                </span>
              </div>

              <div className="text-center md:justify-self-end">
                <div className="text-xs text-slate-600 md:whitespace-nowrap">
                  Kuala Mandor B, {todayFormatted}
                </div>
                <div className="text-xs font-semibold text-slate-700 mt-0.5 md:whitespace-nowrap">
                  Guru Pengampu {subject}
                </div>
                <div className="relative h-14 sm:h-16 flex items-center justify-center my-1">
                  {teacherSignature ? (
                    <img
                      src={teacherSignature}
                      alt="TTD Guru Pengampu"
                      draggable={false}
                      onPointerDown={(e) => startDragSlot('teacherSignature', e)}
                      onPointerMove={moveDragSlot}
                      onPointerUp={endDragSlot}
                      onPointerCancel={endDragSlot}
                      className={`max-h-14 sm:max-h-16 max-w-[165px] object-contain select-none ${
                        editMode
                          ? `cursor-grab active:cursor-grabbing touch-none rounded-lg ${
                              selectedSlot === 'teacherSignature'
                                ? 'ring-2 ring-emerald-500 bg-emerald-500/5'
                                : 'ring-1 ring-dashed ring-slate-400/60'
                            }`
                          : ''
                      }`}
                      style={{
                        transform: `translate(${tLayout.offsetX}px, ${tLayout.offsetY}px) scale(${tLayout.scale / 100})`,
                      }}
                    />
                  ) : editMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlot('teacherSignature');
                        fileInputRef.current?.click();
                      }}
                      className={`px-2.5 py-1 rounded-md border border-dashed text-[10px] font-bold cursor-pointer ${
                        selectedSlot === 'teacherSignature'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white/90 border-slate-400 text-slate-600'
                      }`}
                    >
                      + TTD Guru
                    </button>
                  ) : null}
                </div>
                <div
                  className="text-lg sm:text-xl font-bold text-slate-900 md:whitespace-nowrap"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {teacherName}
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* Direct On-Certificate Editor Dock */}
      {editMode && (() => {
        const curLayout = assetLayout[selectedSlot];
        const curTune = tuning[selectedSlot];
        const curImg = slotImages[selectedSlot];
        const isStamp = selectedSlot === 'schoolStamp';
        const isBusy = processingSlot === selectedSlot;

        return (
          <div className="max-w-4xl mx-auto rounded-2xl bg-slate-50 border-2 border-emerald-300 p-4 sm:p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-950">
                <i className="fa-solid fa-hand-pointer text-emerald-600"></i>
                <span>Geser TTD/stempel langsung di sertifikat, atau atur detail di bawah:</span>
              </div>
              {syncing && (
                <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
                  <i className="fa-solid fa-circle-notch fa-spin"></i>
                  <span>Menyimpan...</span>
                </span>
              )}
            </div>

            {editError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-800">
                {editError}
              </div>
            )}

            {/* Slot Tabs */}
            <div className="flex flex-wrap gap-2">
              {(['principalSignature', 'schoolStamp', 'teacherSignature'] as AssetSlotKey[]).map(
                (slotKey) => {
                  const active = selectedSlot === slotKey;
                  const hasImg = Boolean(slotImages[slotKey]);
                  return (
                    <button
                      key={slotKey}
                      type="button"
                      onClick={() => {
                        audioSynth.playClick();
                        setSelectedSlot(slotKey);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer border transition-colors ${
                        active
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      <i
                        className={`fa-solid ${
                          slotKey === 'schoolStamp'
                            ? 'fa-stamp'
                            : slotKey === 'principalSignature'
                            ? 'fa-pen-nib'
                            : 'fa-signature'
                        }`}
                      ></i>
                      <span>{slotLabels[slotKey]}</span>
                      {hasImg && (
                        <span
                          className={`w-2 h-2 rounded-full ${
                            active ? 'bg-amber-300' : 'bg-emerald-500'
                          }`}
                        ></span>
                      )}
                    </button>
                  );
                }
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadSlotFile(selectedSlot, file);
                e.target.value = '';
              }}
            />

            {/* Active Slot Action Bar + Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
              {/* Upload / Clean / Ink Color */}
              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      audioSynth.playClick();
                      fileInputRef.current?.click();
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <i className={`fa-solid ${isBusy ? 'fa-circle-notch fa-spin' : 'fa-upload'}`}></i>
                    <span>{curImg ? 'Ganti Gambar' : `Upload ${slotLabels[selectedSlot]}`}</span>
                  </button>
                  {curImg && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleClearSlot(selectedSlot)}
                      className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs cursor-pointer"
                      title="Hapus gambar"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  )}
                </div>

                {curImg && (
                  <>
                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-0.5">
                        <span>Pembersih Latar Kertas</span>
                        <span className="tabular-nums text-emerald-700">{curTune.sensitivity}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={90}
                        step={5}
                        value={curTune.sensitivity}
                        onChange={(e) =>
                          handleReCleanSlot(
                            selectedSlot,
                            Number(e.target.value),
                            curTune.inkMode
                          )
                        }
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-bold text-slate-600">Warna Tinta:</span>
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5 gap-0.5">
                        {(isStamp
                          ? ([
                              { id: 'original', label: 'Asli' },
                              { id: 'blue', label: 'Biru' },
                              { id: 'purple', label: 'Ungu' },
                              { id: 'red', label: 'Merah' },
                            ] as { id: InkColorMode; label: string }[])
                          : ([
                              { id: 'original', label: 'Asli' },
                              { id: 'black', label: 'Hitam' },
                              { id: 'navy', label: 'Biru' },
                            ] as { id: InkColorMode; label: string }[])
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              handleReCleanSlot(selectedSlot, curTune.sensitivity, m.id)
                            }
                            className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                              curTune.inkMode === m.id
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-600 hover:bg-white'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Size & Position */}
              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 text-[11px]">
                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                    <span>Ukuran</span>
                    <span className="tabular-nums text-emerald-700">{curLayout.scale}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={160}
                    step={5}
                    value={curLayout.scale}
                    onChange={(e) =>
                      updateSlotTransform(selectedSlot, { scale: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                      <span>Kiri / Kanan</span>
                      <span className="tabular-nums text-emerald-700">
                        {curLayout.offsetX > 0 ? `+${curLayout.offsetX}` : curLayout.offsetX}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      step={2}
                      value={curLayout.offsetX}
                      onChange={(e) =>
                        updateSlotTransform(selectedSlot, { offsetX: Number(e.target.value) })
                      }
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                      <span>Atas / Bawah</span>
                      <span className="tabular-nums text-emerald-700">
                        {curLayout.offsetY > 0 ? `+${curLayout.offsetY}` : curLayout.offsetY}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-28}
                      max={28}
                      step={2}
                      value={curLayout.offsetY}
                      onChange={(e) =>
                        updateSlotTransform(selectedSlot, { offsetY: Number(e.target.value) })
                      }
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Stamp Rotation / Opacity + Reset */}
              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 text-[11px] flex flex-col justify-between">
                {isStamp ? (
                  <div className="space-y-2.5">
                    <div>
                      <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                        <span>Kemiringan Stempel</span>
                        <span className="tabular-nums text-emerald-700">{curLayout.rotate}°</span>
                      </div>
                      <input
                        type="range"
                        min={-25}
                        max={25}
                        step={1}
                        value={curLayout.rotate}
                        onChange={(e) =>
                          updateSlotTransform('schoolStamp', { rotate: Number(e.target.value) })
                        }
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between font-bold text-slate-700 mb-0.5">
                        <span>Ketebalan Tinta Stempel</span>
                        <span className="tabular-nums text-emerald-700">{curLayout.opacity}%</span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={100}
                        step={5}
                        value={curLayout.opacity}
                        onChange={(e) =>
                          updateSlotTransform('schoolStamp', { opacity: Number(e.target.value) })
                        }
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Seret tanda tangan langsung di atas sertifikat atau geser ukuran & posisi agar sejajar dengan nama.
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleResetSlotPosition(selectedSlot)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <i className="fa-solid fa-rotate-left"></i>
                    <span>Reset Posisi</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            audioSynth.playClick();
            setEditMode((prev) => !prev);
          }}
          className={`bouncy-btn px-5 py-3 rounded-2xl border font-bold text-sm inline-flex items-center gap-2 cursor-pointer ${
            editMode
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'bg-white hover:bg-emerald-50 border-emerald-300 text-emerald-900'
          }`}
        >
          <i className={`fa-solid ${editMode ? 'fa-check' : 'fa-sliders'}`}></i>
          <span>
            {editMode ? 'Selesai Atur TTD & Stempel' : 'Atur TTD & Stempel Langsung'}
          </span>
        </button>

        <button
          type="button"
          onClick={downloadCertificatePng}
          className="bouncy-btn px-5 py-3 rounded-2xl bg-[#0D3B2E] hover:bg-[#092A20] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <i className="fa-solid fa-download"></i>
          <span>{isSample ? 'Unduh Contoh Sertifikat (.PNG)' : 'Unduh Sertifikat (.PNG)'}</span>
        </button>
      </div>
    </div>
  );
};

export const QuizSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const initialCertDefaults = useMemo(() => {
    const saved = loadTeacherCertConfig();
    if (typeof window === 'undefined') return saved;
    const params = getCombinedUrlParams();
    return {
      defaultClass: params.get('kelas') || saved.defaultClass,
      defaultCertNo: params.get('no') || saved.defaultCertNo,
      principalName: params.get('kepsek') || saved.principalName,
    };
  }, []);

  const [studentName, setStudentName] = useState<string>('');
  const [studentClass, setStudentClass] = useState<string>(initialCertDefaults.defaultClass);
  const [certNumber, setCertNumber] = useState<string>(initialCertDefaults.defaultCertNo);
  const [principalName, setPrincipalName] = useState<string>(initialCertDefaults.principalName);
  const [nameError, setNameError] = useState<string>('');
  const [activeLevel, setActiveLevel] = useState<LevelKey | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);
  const [showSampleCert, setShowSampleCert] = useState<boolean>(true);
  const [showSignUpload, setShowSignUpload] = useState<boolean>(false);
  const [certAssets, setCertAssets] = useState<CertAssets>(() => loadCertAssets());
  const [sampleLevel, setSampleLevel] = useState<LevelKey>('mudah');
  const [completedScores, setCompletedScores] = useState<Partial<Record<LevelKey, number>>>({});

  useEffect(() => {
    const syncAssets = () => setCertAssets(loadCertAssets());
    window.addEventListener(CERT_ASSETS_UPDATED_EVENT, syncAssets);
    return () => window.removeEventListener(CERT_ASSETS_UPDATED_EVENT, syncAssets);
  }, []);

  useEffect(() => {
    setActiveLevel(null);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
    setCompletedScores({});
  }, [curriculum.moduleId]);

  const questions = activeLevel ? curriculum.quizBank[activeLevel] : [];
  const currentQ = questions[currentIndex];
  const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const pointsPerQuestion = questions.length > 0 ? Math.round(100 / questions.length) : 10;

  const startLevel = (level: LevelKey) => {
    setSampleLevel(level);
    if (!studentName.trim()) {
      audioSynth.playWrong();
      setNameError('Silakan masukkan nama lengkapmu terlebih dahulu untuk sertifikat hasil.');
      return;
    }
    setNameError('');
    audioSynth.playClick();
    setActiveLevel(level);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handleAnswer = (idx: number) => {
    if (selectedOption !== null || !currentQ) return;
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      audioSynth.playCorrect();
      setCorrectCount((prev) => prev + 1);
    } else {
      audioSynth.playWrong();
    }
  };

  const handleNextQuestion = () => {
    audioSynth.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      if (activeLevel) {
        setCompletedScores((prev) => ({ ...prev, [activeLevel]: score }));
        setSampleLevel(activeLevel);
      }
      setFinished(true);
      audioSynth.playCelebrate();
      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  };

  const resetToLevelMenu = () => {
    audioSynth.playClick();
    setActiveLevel(null);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const levelMeta: Record<LevelKey, { title: string; subtitle: string; badge: string; color: string }> = {
    mudah: {
      title: 'Level 1: Mudah',
      subtitle: `${curriculum.quizBank.mudah.length} Soal · Pengertian & Konsep Dasar`,
      badge: 'Dasar Konsep',
      color: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400 text-emerald-900',
    },
    sedang: {
      title: 'Level 2: Sedang',
      subtitle: `${curriculum.quizBank.sedang.length} Soal · Analisis Pemahaman & Keterkaitan Konsep`,
      badge: 'Analisis',
      color: 'bg-sky-50 border-sky-200 hover:border-sky-400 text-sky-900',
    },
    sulit: {
      title: 'Level 3: Sulit',
      subtitle: `${curriculum.quizBank.sulit.length} Soal · Studi Kasus HOTS Kehidupan Sehari-hari`,
      badge: 'HOTS & Aplikasi',
      color: 'bg-amber-50 border-amber-200 hover:border-amber-400 text-amber-900',
    },
  };

  const getMotivation = (finalScore: number) => {
    if (finalScore >= 90) {
      return {
        predikat: 'Mumtaz (Sangat Unggul)',
        quote: `Luar biasa! Pemahamanmu tentang ${curriculum.meta.topicTitle} sangat matang. Terus amalkan nilai kebaikan dan semangat belajar di ${curriculum.meta.schoolName}!`,
      };
    }
    if (finalScore >= 70) {
      return {
        predikat: 'Jayyid Jiddan (Baik Sekali)',
        quote: `Hebat! Kamu sudah menguasai konsep dan penerapan materi ${curriculum.meta.topicTitle} dengan baik. Terus pertahankan prestasimu!`,
      };
    }
    return {
      predikat: 'Terus Bertumbuh',
      quote:
        'Tidak apa-apa jika nilai belum maksimal—belajar adalah proses bertumbuh! Pelajari kembali pembahasannya lalu coba ulangi tantangan ini.',
    };
  };

  // Screen 1: Level & Name Selector
  if (!activeLevel) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-rose-600 mb-1">Evaluasi Interaktif · 4 Pilihan Jawaban</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Kuis: {curriculum.meta.topicTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer self-start"
          >
            <span>Lompat ke Games Edukatif</span>
            <i className="fa-solid fa-gamepad"></i>
          </button>
        </div>

        {/* Name, Class, Certificate Number & Principal Name inputs */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="quiz-name" className="block text-sm font-bold text-slate-800 mb-1.5">
              Nama Lengkap Siswa
            </label>
            <input
              id="quiz-name"
              type="text"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder="Contoh: Shaka atau Haflasea"
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
            />
            {nameError && <p className="text-xs font-bold text-rose-600 mt-1.5">{nameError}</p>}
          </div>

          <div>
            <label htmlFor="quiz-class" className="block text-sm font-bold text-slate-800 mb-1.5">
              Kelas & Sekolah
            </label>
            <input
              id="quiz-class"
              type="text"
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
            />
          </div>

          <div>
            <label htmlFor="quiz-cert-no" className="block text-sm font-bold text-slate-800 mb-1.5">
              Nomor Sertifikat
            </label>
            <input
              id="quiz-cert-no"
              type="text"
              value={certNumber}
              onChange={(e) => setCertNumber(e.target.value)}
              placeholder="421.3/001/PAI-XII/SMAN2-KMB/2026"
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800 tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="quiz-principal" className="block text-sm font-bold text-slate-800 mb-1.5">
              Nama Kepala Sekolah
            </label>
            <input
              id="quiz-principal"
              type="text"
              value={principalName}
              onChange={(e) => setPrincipalName(e.target.value)}
              placeholder="Opsional (kosong = titik-titik TTD)"
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
            />
          </div>
        </div>

        {/* 3 Level Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['mudah', 'sedang', 'sulit'] as LevelKey[]).map((lvl) => {
            const info = levelMeta[lvl];
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => startLevel(lvl)}
                className={`bouncy-card rounded-3xl border-2 p-6 text-left flex flex-col justify-between gap-4 cursor-pointer ${info.color}`}
              >
                <div>
                  <div className="text-xs font-bold opacity-75 mb-1">{info.badge}</div>
                  <h3 className="font-bold text-xl mb-2">{info.title}</h3>
                  <p className="text-sm opacity-90 leading-relaxed">{info.subtitle}</p>
                </div>
                <div className="inline-flex items-center gap-2 font-bold text-sm">
                  <span>Mulai Kuis Level Ini</span>
                  <i className="fa-solid fa-play"></i>
                </div>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div>
            <h3 className="font-bold text-lg text-slate-900">Pratinjau Sertifikat per Level</h3>
            <p className="text-xs text-slate-500">
              Pilih level di samping untuk melihat sertifikat sesuai level evaluasi (otomatis terisi skor asli setelah kuis selesai).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
              {(['mudah', 'sedang', 'sulit'] as LevelKey[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    audioSynth.playClick();
                    setSampleLevel(lvl);
                    if (!showSampleCert) setShowSampleCert(true);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    sampleLevel === lvl
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {levelMeta[lvl].title}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick();
                setShowSignUpload((prev) => !prev);
              }}
              className={`bouncy-btn px-4 py-2 rounded-xl border font-bold text-xs inline-flex items-center gap-2 cursor-pointer ${
                showSignUpload
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-900'
              }`}
            >
              <i className="fa-solid fa-signature"></i>
              <span>{showSignUpload ? 'Tutup Menu Upload TTD & Stempel' : 'Upload TTD & Stempel'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioSynth.playClick();
                setShowSampleCert((prev) => !prev);
              }}
              className="bouncy-btn px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <i className={`fa-solid ${showSampleCert ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              <span>{showSampleCert ? 'Sembunyikan Contoh' : 'Lihat Contoh Sertifikat'}</span>
            </button>
          </div>
        </div>

        {showSignUpload && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
            <SignatureStampManager compact />
          </div>
        )}

        {showSampleCert && (() => {
          const recordedScore = completedScores[sampleLevel];
          const displayScore = recordedScore !== undefined ? recordedScore : 90;
          const displayMot = getMotivation(displayScore);
          return (
            <div className="pt-2">
              <CertificateCard
                studentName={studentName.trim() || 'Shaka Pratama'}
                studentClass={studentClass}
                certificateNumber={certNumber.trim() || '421.3/001/PAI-XII/SMAN2-KMB/2026'}
                principalName={principalName.trim() || '( ........................................ )'}
                schoolName={curriculum.meta.schoolName}
                subject={curriculum.meta.subject}
                topicTitle={curriculum.meta.topicTitle}
                teacherName={curriculum.meta.teacherName}
                principalSignature={certAssets.principalSignature}
                schoolStamp={certAssets.schoolStamp}
                teacherSignature={certAssets.teacherSignature}
                assetLayout={certAssets.layout}
                levelTitle={levelMeta[sampleLevel].title}
                score={displayScore}
                predikat={displayMot.predikat}
                quote={displayMot.quote}
                isSample={recordedScore === undefined}
              />
            </div>
          );
        })()}
      </div>
    );
  }

  // Screen 3: Certificate & Celebration
  if (finished) {
    const mot = getMotivation(score);
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-8 shadow-sm space-y-6">
        <CertificateCard
          studentName={studentName}
          studentClass={studentClass}
          certificateNumber={certNumber.trim() || '421.3/001/PAI-XII/SMAN2-KMB/2026'}
          principalName={principalName.trim() || '( ........................................ )'}
          schoolName={curriculum.meta.schoolName}
          subject={curriculum.meta.subject}
          topicTitle={curriculum.meta.topicTitle}
          teacherName={curriculum.meta.teacherName}
          principalSignature={certAssets.principalSignature}
          schoolStamp={certAssets.schoolStamp}
          teacherSignature={certAssets.teacherSignature}
          assetLayout={certAssets.layout}
          levelTitle={levelMeta[activeLevel].title}
          score={score}
          predikat={mot.predikat}
          quote={mot.quote}
        />

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioSynth.playCelebrate();
              confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
            }}
            className="bouncy-btn px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-sparkles"></i>
            <span>Rayakan Lagi</span>
          </button>
          <button
            type="button"
            onClick={() => startLevel(activeLevel)}
            className="bouncy-btn px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-rotate-right"></i>
            <span>Ulangi Level Ini</span>
          </button>
          <button
            type="button"
            onClick={resetToLevelMenu}
            className="bouncy-btn px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-layer-group"></i>
            <span>Pilih Level Lain</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Mainkan Games Edukatif</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    );
  }

  // Screen 2: Active Quiz Question
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs font-bold text-slate-500">
            {levelMeta[activeLevel].title} · {currentQ.tpRef} · Peserta: {studentName}
          </div>
          <div className="font-bold text-lg text-slate-900 tabular-nums">
            Soal {currentIndex + 1} dari {questions.length}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-sm text-emerald-800 tabular-nums">
            Skor: {score}
          </div>
          <button
            type="button"
            onClick={resetToLevelMenu}
            className="bouncy-btn px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-right-from-bracket"></i>
            <span>Keluar / Ganti Level</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-emerald-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question */}
      <div className="space-y-4">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">{currentQ.question}</h3>

        <div className="grid grid-cols-1 gap-3">
          {currentQ.options.map((opt, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentQ.correctIndex;
            const answered = selectedOption !== null;

            let btnStyle = 'bg-slate-50 border-slate-200 hover:border-sky-400 hover:bg-sky-50 text-slate-800';
            if (answered) {
              if (isCorrect) {
                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
              } else if (isSelected && !isCorrect) {
                btnStyle = 'bg-rose-50 border-rose-500 text-rose-950';
              } else {
                btnStyle = 'bg-slate-50 border-slate-200 text-slate-500 opacity-75';
              }
            }

            return (
              <button
                key={letter}
                type="button"
                disabled={answered}
                onClick={() => handleAnswer(idx)}
                className={`bouncy-btn w-full text-left p-4 rounded-2xl border-2 font-semibold flex items-start gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span className="w-8 h-8 rounded-xl bg-white border border-slate-300 flex items-center justify-center font-bold text-sm shrink-0 text-slate-800">
                  {letter}
                </span>
                <span className="pt-0.5 leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Box */}
      {selectedOption !== null && (
        <div
          className={`rounded-2xl border p-5 space-y-3 ${
            selectedOption === currentQ.correctIndex
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-base">
            <i
              className={`fa-solid ${
                selectedOption === currentQ.correctIndex ? 'fa-circle-check text-emerald-600' : 'fa-circle-xmark text-rose-600'
              }`}
            ></i>
            <span>
              {selectedOption === currentQ.correctIndex
                ? `Jawaban Benar! (+${pointsPerQuestion} Poin)`
                : `Jawaban Belum Tepat — Kunci: ${['A', 'B', 'C', 'D'][currentQ.correctIndex]}`}
            </span>
          </div>
          <p className="text-sm leading-relaxed">
            <strong>Keterangan Penjelasan:</strong> {currentQ.optionFeedback[selectedOption]}
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleNextQuestion}
              className="bouncy-btn px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{currentIndex + 1 < questions.length ? 'Soal Selanjutnya' : 'Lihat Sertifikat Hasil'}</span>
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const GamesSection: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { curriculum } = useCurriculum();
  const sortCategories = curriculum.games.sortCategories;
  const sortItems = curriculum.games.sortItems;
  const memoryPairs = curriculum.games.memoryPairs;

  const [gameMode, setGameMode] = useState<'sort' | 'memory'>('sort');

  // --- GAME 1: PILAH KATEGORI (DRAG & DROP + TAP FALLBACK) ---
  const [placed, setPlaced] = useState<Record<string, 'taat' | 'maksiat' | 'musibah'>>({});
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [sortFeedback, setSortFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setPlaced({});
    setSelectedCardId(null);
    setSortFeedback(null);
  }, [curriculum.moduleId]);

  const remainingItems = sortItems.filter((it) => !placed[it.id]);
  const sortCompleted = sortItems.length > 0 && remainingItems.length === 0;

  const placeItem = (item: SortGameItem, targetCat: 'taat' | 'maksiat' | 'musibah') => {
    if (item.category === targetCat) {
      audioSynth.playCorrect();
      const nextPlaced = { ...placed, [item.id]: targetCat };
      setPlaced(nextPlaced);
      setSelectedCardId(null);
      setSortFeedback({ ok: true, msg: `Benar! ${item.explanation}` });

      if (Object.keys(nextPlaced).length === sortItems.length) {
        audioSynth.playCelebrate();
        confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
      }
    } else {
      audioSynth.playWrong();
      setSortFeedback({
        ok: false,
        msg: 'Belum pas untuk kategori tersebut. Coba perhatikan kembali kecocokan konsepnya!',
      });
    }
  };

  const resetSortGame = () => {
    audioSynth.playClick();
    setPlaced({});
    setSelectedCardId(null);
    setSortFeedback(null);
  };

  // --- GAME 2: MEMORY MATCH ---
  const deck = useMemo(() => {
    const cards = memoryPairs.flatMap((pair) => [
      { uid: `${pair.id}-a`, pairId: pair.id, text: pair.term, kind: 'Istilah / Konsep' },
      { uid: `${pair.id}-b`, pairId: pair.id, text: pair.match, kind: 'Makna' },
    ]);
    return [...cards].sort((a, b) => a.uid.localeCompare(b.uid) * -1 + (a.text.length - b.text.length));
  }, [memoryPairs]);

  const [openCards, setOpenCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState<number>(0);

  useEffect(() => {
    setOpenCards([]);
    setMatchedPairs([]);
    setMoves(0);
  }, [curriculum.moduleId]);

  const handleFlipMemory = (uid: string, pairId: string) => {
    if (openCards.length >= 2 || openCards.includes(uid) || matchedPairs.includes(pairId)) return;
    audioSynth.playFlip();
    const nextOpen = [...openCards, uid];
    setOpenCards(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const first = deck.find((c) => c.uid === nextOpen[0]);
      const second = deck.find((c) => c.uid === nextOpen[1]);
      if (first && second && first.pairId === second.pairId) {
        audioSynth.playCorrect();
        const nextMatched = [...matchedPairs, pairId];
        setMatchedPairs(nextMatched);
        setOpenCards([]);
        if (nextMatched.length === memoryPairs.length) {
          audioSynth.playCelebrate();
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
        }
      } else {
        setTimeout(() => {
          setOpenCards([]);
        }, 750);
      }
    }
  };

  const resetMemory = () => {
    audioSynth.playClick();
    setOpenCards([]);
    setMatchedPairs([]);
    setMoves(0);
  };

  const zoneColors: Record<'emerald' | 'sky' | 'amber', { style: string; header: string }> = {
    emerald: { style: 'bg-emerald-50/70 border-emerald-300', header: 'text-emerald-900' },
    sky: { style: 'bg-sky-50/70 border-sky-300', header: 'text-sky-900' },
    amber: { style: 'bg-amber-50/70 border-amber-300', header: 'text-amber-900' },
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-indigo-700 mb-1">
              Gamifikasi Pembelajaran · {curriculum.meta.topicTitle}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Games Edukatif Interaktif</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              onNext();
            }}
            className="bouncy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer self-start"
          >
            <span>Lanjut ke Kesimpulan</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        {/* Game Mode Toggle */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              setGameMode('sort');
            }}
            className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              gameMode === 'sort' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-arrows-up-down-left-right"></i>
            <span>Game 1: Pilah Kategori Konsep</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioSynth.playClick();
              setGameMode('memory');
            }}
            className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              gameMode === 'memory' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-clone"></i>
            <span>Game 2: Memory Match Konsep</span>
          </button>
        </div>

        {gameMode === 'sort' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-indigo-50 border border-indigo-200 rounded-2xl p-4">
              <p className="text-sm text-indigo-950 font-semibold">
                Cara main: <strong>Seret kartu (Drag & Drop)</strong> ke kotak kategori yang tepat, atau{' '}
                <strong>Klik/Ketuk kartu lalu ketuk kotak tujuan</strong> (ramah layar sentuh HP!).
              </p>
              <button
                type="button"
                onClick={resetSortGame}
                className="bouncy-btn px-4 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-800 font-bold text-xs cursor-pointer"
              >
                Reset Game ({Object.keys(placed).length}/{sortItems.length})
              </button>
            </div>

            {sortFeedback && (
              <div
                className={`rounded-2xl border p-4 text-sm font-semibold flex items-center gap-2.5 ${
                  sortFeedback.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                }`}
              >
                <i className={`fa-solid ${sortFeedback.ok ? 'fa-circle-check text-emerald-600' : 'fa-circle-exclamation text-rose-600'}`}></i>
                <span>{sortFeedback.msg}</span>
              </div>
            )}

            {/* Draggable / Tappable Cards Pool */}
            {!sortCompleted ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {remainingItems.map((item) => {
                  const isSelected = selectedCardId === item.id;
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.id);
                        setSelectedCardId(item.id);
                      }}
                      onClick={() => {
                        audioSynth.playClick();
                        setSelectedCardId(isSelected ? null : item.id);
                      }}
                      className={`bouncy-card p-4 rounded-2xl border-2 cursor-pointer select-none transition-colors ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                          : 'bg-slate-50 hover:bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold leading-snug">{item.text}</span>
                        <i className={`fa-solid fa-grip-vertical text-xs mt-1 ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}></i>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-300 p-6 text-center space-y-3">
                <i className="fa-solid fa-medal text-4xl text-emerald-600"></i>
                <h3 className="font-bold text-xl text-emerald-950">
                  Selamat! Semua {sortItems.length} Kartu Berhasil Dipilah!
                </h3>
                <p className="text-sm text-emerald-800">
                  Kamu sudah mahir mengelompokkan seluruh konsep utama pada materi {curriculum.meta.topicTitle}.
                </p>
                <button
                  type="button"
                  onClick={resetSortGame}
                  className="bouncy-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm cursor-pointer"
                >
                  Main Ulang
                </button>
              </div>
            )}

            {/* 3 Target Drop Zones */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sortCategories.map((zone) => {
                const itemsInZone = sortItems.filter((it) => placed[it.id] === zone.id);
                const palette = zoneColors[zone.color] || zoneColors.emerald;
                return (
                  <div
                    key={zone.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedId = e.dataTransfer.getData('text/plain') || selectedCardId;
                      const found = sortItems.find((x) => x.id === droppedId);
                      if (found && !placed[found.id]) {
                        placeItem(found, zone.id);
                      }
                    }}
                    onClick={() => {
                      if (selectedCardId) {
                        const found = sortItems.find((x) => x.id === selectedCardId);
                        if (found && !placed[found.id]) {
                          placeItem(found, zone.id);
                        }
                      }
                    }}
                    className={`rounded-2xl border-2 border-dashed p-4 min-h-[190px] flex flex-col gap-3 transition-colors ${palette.style} ${
                      selectedCardId ? 'ring-2 ring-indigo-300 cursor-pointer' : ''
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-500 italic">{zone.sublabel}</div>
                      <h4 className={`font-bold text-base ${palette.header}`}>{zone.label}</h4>
                    </div>

                    <div className="space-y-2 flex-1">
                      {itemsInZone.length === 0 ? (
                        <div className="text-xs text-slate-400 italic py-4 text-center">
                          {selectedCardId ? 'Klik kotak ini untuk menempatkan kartu' : 'Lepaskan kartu di sini'}
                        </div>
                      ) : (
                        itemsInZone.map((it) => (
                          <div key={it.id} className="bg-white rounded-xl p-2.5 text-xs font-bold text-slate-800 border border-slate-200 shadow-xs flex items-center gap-2">
                            <i className="fa-solid fa-circle-check text-emerald-600 shrink-0"></i>
                            <span>{it.text}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* GAME 2: MEMORY MATCH */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
              <p className="text-sm text-sky-950 font-semibold">
                Cocokkan {memoryPairs.length} pasang kartu Istilah / Konsep dengan Maknanya! Langkah: <span className="tabular-nums font-bold">{moves}</span> · Cocok:{' '}
                <span className="tabular-nums font-bold">
                  {matchedPairs.length}/{memoryPairs.length}
                </span>
              </p>
              <button
                type="button"
                onClick={resetMemory}
                className="bouncy-btn px-4 py-2 rounded-xl bg-white border border-sky-200 text-sky-800 font-bold text-xs cursor-pointer"
              >
                Acak Ulang Kartu
              </button>
            </div>

            {matchedPairs.length === memoryPairs.length && memoryPairs.length > 0 && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-5 text-center space-y-2">
                <h3 className="font-bold text-lg text-emerald-950">Hebat! Semua Pasangan Konsep Cocok!</h3>
                <p className="text-sm text-emerald-800">Diselesaikan dalam {moves} langkah.</p>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {deck.map((card) => {
                const isRevealed = openCards.includes(card.uid) || matchedPairs.includes(card.pairId);
                const isMatched = matchedPairs.includes(card.pairId);
                return (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => handleFlipMemory(card.uid, card.pairId)}
                    className={`bouncy-card min-h-[120px] rounded-2xl border-2 p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                      isMatched
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : isRevealed
                        ? 'bg-sky-50 border-sky-400 text-sky-950'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                    }`}
                  >
                    {isRevealed ? (
                      <>
                        <span className="text-[11px] font-bold opacity-70 mb-1">{card.kind}</span>
                        <span className="text-xs sm:text-sm font-bold leading-snug">{card.text}</span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <i className="fa-solid fa-star-and-crescent text-xl text-amber-300"></i>
                        <span className="text-xs font-bold text-slate-300">Buka Kartu</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
