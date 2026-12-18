import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import WordExtractor from 'word-extractor';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODULES_DIR = path.resolve(__dirname, '.data', 'modules');
const ASSETS_DIR = path.resolve(__dirname, '.data', 'assets');

if (!fs.existsSync(MODULES_DIR)) {
  fs.mkdirSync(MODULES_DIR, { recursive: true });
}
if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ayahRefSchema = {
  type: Type.OBJECT,
  properties: {
    surah: { type: Type.INTEGER, description: 'Nomor surah Al-Quran (1-114) jika ayat Al-Quran.' },
    ayah: { type: Type.INTEGER, description: 'Nomor ayat dalam surah tersebut.' },
  },
  required: ['surah', 'ayah'],
};

const quizQuestionSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.INTEGER },
    question: { type: Type.STRING },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Tepat 4 pilihan jawaban.',
    },
    correctIndex: { type: Type.INTEGER, description: 'Indeks jawaban benar 0 sampai 3.' },
    optionFeedback: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Tepat 4 umpan balik penjelasan untuk masing-masing pilihan A, B, C, D.',
    },
    tpRef: { type: Type.STRING, description: 'Referensi tujuan pembelajaran, misalnya TP 1.' },
  },
  required: ['id', 'question', 'options', 'correctIndex', 'optionFeedback', 'tpRef'],
};

const curriculumResponseSchema = {
  type: Type.OBJECT,
  properties: {
    meta: {
      type: Type.OBJECT,
      properties: {
        subject: { type: Type.STRING, description: 'Nama mata pelajaran dari modul ajar.' },
        gradeLevel: { type: Type.STRING, description: 'Jenjang/kelas, misalnya Kelas XII atau Fase F.' },
        topicTitle: { type: Type.STRING, description: 'Judul materi/topik utama modul ajar.' },
        subtitle: { type: Type.STRING, description: 'Subjudul singkat format: Kelas · Mata Pelajaran.' },
        heroDescription: { type: Type.STRING, description: 'Ringkasan menarik 2 kalimat tentang materi modul ajar.' },
        schoolName: { type: Type.STRING, description: 'Nama sekolah jika ada di modul, atau SMAN 2 Kuala Mandor B.' },
        teacherName: { type: Type.STRING, description: 'Nama penyusun/guru jika ada di modul, atau Yahya, S.Pd.I..' },
      },
      required: ['subject', 'gradeLevel', 'topicTitle', 'subtitle', 'heroDescription', 'schoolName', 'teacherName'],
    },
    tujuan: {
      type: Type.ARRAY,
      description: '4 sampai 5 tujuan pembelajaran dari modul ajar.',
      items: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.STRING, description: '01, 02, dst.' },
          title: { type: Type.STRING },
          desc: { type: Type.STRING },
          icon: {
            type: Type.STRING,
            description: 'Salah satu class FontAwesome solid: fa-book-quran, fa-layer-group, fa-sun, fa-compass, fa-hands-holding-heart, fa-lightbulb, fa-scale-balanced, fa-atom, fa-globe.',
          },
          accent: { type: Type.STRING, description: 'emerald, sky, amber, atau rose.' },
        },
        required: ['number', 'title', 'desc', 'icon', 'accent'],
      },
    },
    pemantik: {
      type: Type.ARRAY,
      description: '2 sampai 3 kartu pertanyaan pemantik reflektif.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          tag: { type: Type.STRING },
          frontTitle: { type: Type.STRING },
          frontQuestion: { type: Type.STRING },
          backTitle: { type: Type.STRING },
          backAnswer: { type: Type.STRING },
          dalil: { type: Type.STRING, description: 'Referensi sumber/dalil/konsep pendukung.' },
          arabic: { type: Type.STRING, description: 'Teks Arab berharakat jika ada ayat/hadis relevan, kosongkan jika non-PAI.' },
          ayahRefs: { type: Type.ARRAY, items: ayahRefSchema },
          tafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah karya M. Quraish Shihab terkait ayat Al-Quran pada dalil; kosongkan jika bukan ayat Al-Quran.' },
          imamSyafiiOpinion: { type: Type.STRING, description: 'Pendapat atau hikmah Imam Asy-Syafii terkait kandungan ayat Al-Quran tersebut; kosongkan jika bukan ayat Al-Quran.' },
        },
        required: ['id', 'tag', 'frontTitle', 'frontQuestion', 'backTitle', 'backAnswer', 'dalil'],
      },
    },
    materiPengertian: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING, description: 'Label tab, misal Pengertian & Konsep.' },
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        points: {
          type: Type.ARRAY,
          description: '3 poin inti materi.',
          items: {
            type: Type.OBJECT,
            properties: {
              heading: { type: Type.STRING },
              text: { type: Type.STRING },
            },
            required: ['heading', 'text'],
          },
        },
        arabic: { type: Type.STRING },
        surahRef: { type: Type.STRING },
        ayahRefs: { type: Type.ARRAY, items: ayahRefSchema },
        translation: { type: Type.STRING },
        tafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah (M. Quraish Shihab) untuk dalil Al-Quran pada tab ini.' },
        imamSyafiiOpinion: { type: Type.STRING, description: 'Pendapat/hikmah Imam Asy-Syafii terkait dalil Al-Quran pada tab ini.' },
      },
      required: ['label', 'title', 'summary', 'points'],
    },
    materiMacam: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING, description: 'Label tab 2, misal 3 Pilar / Klasifikasi.' },
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        pillars: {
          type: Type.ARRAY,
          description: 'Tepat 3 pilar atau klasifikasi konsep utama dari modul ajar.',
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              arabicTerm: { type: Type.STRING },
              arabicScript: { type: Type.STRING },
              color: { type: Type.STRING, description: 'emerald, sky, atau amber.' },
              desc: { type: Type.STRING },
              examples: { type: Type.ARRAY, items: { type: Type.STRING }, description: '3 contoh nyata.' },
            },
            required: ['name', 'color', 'desc', 'examples'],
          },
        },
        arabic: { type: Type.STRING },
        surahRef: { type: Type.STRING },
        ayahRefs: { type: Type.ARRAY, items: ayahRefSchema },
        translation: { type: Type.STRING },
        tafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah (M. Quraish Shihab) untuk dalil Al-Quran pada tab ini.' },
        imamSyafiiOpinion: { type: Type.STRING, description: 'Pendapat/hikmah Imam Asy-Syafii terkait dalil Al-Quran pada tab ini.' },
      },
      required: ['label', 'title', 'summary', 'pillars'],
    },
    materiHikmah: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING, description: 'Label tab 3, misal Hikmah & Manfaat.' },
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        hikmahList: {
          type: Type.ARRAY,
          description: '4 hikmah, manfaat, atau nilai utama materi.',
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              ref: { type: Type.STRING },
              detail: { type: Type.STRING },
            },
            required: ['title', 'ref', 'detail'],
          },
        },
        arabic: { type: Type.STRING },
        surahRef: { type: Type.STRING },
        ayahRefs: { type: Type.ARRAY, items: ayahRefSchema },
        translation: { type: Type.STRING },
        tafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah (M. Quraish Shihab) untuk dalil Al-Quran pada tab ini.' },
        imamSyafiiOpinion: { type: Type.STRING, description: 'Pendapat/hikmah Imam Asy-Syafii terkait dalil Al-Quran pada tab ini.' },
      },
      required: ['label', 'title', 'summary', 'hikmahList'],
    },
    materiPenerapan: {
      type: Type.OBJECT,
      properties: {
        label: { type: Type.STRING, description: 'Label tab 4, misal Penerapan Nyata.' },
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        formula: {
          type: Type.ARRAY,
          description: '4 langkah penerapan nyata.',
          items: {
            type: Type.OBJECT,
            properties: {
              step: { type: Type.STRING },
              desc: { type: Type.STRING },
            },
            required: ['step', 'desc'],
          },
        },
        arabic: { type: Type.STRING },
        surahRef: { type: Type.STRING },
        ayahRefs: { type: Type.ARRAY, items: ayahRefSchema },
        translation: { type: Type.STRING },
        tafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah (M. Quraish Shihab) untuk dalil Al-Quran pada tab ini.' },
        imamSyafiiOpinion: { type: Type.STRING, description: 'Pendapat/hikmah Imam Asy-Syafii terkait dalil Al-Quran pada tab ini.' },
      },
      required: ['label', 'title', 'summary', 'formula'],
    },
    simulasi: {
      type: Type.ARRAY,
      description: '4 skenario studi kasus interaktif sesuai materi modul ajar.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          situation: { type: Type.STRING },
          pillar: { type: Type.STRING },
          dalil: { type: Type.STRING },
          tafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah (M. Quraish Shihab) jika dalil mengutip ayat Al-Quran.' },
          imamSyafiiOpinion: { type: Type.STRING, description: 'Pendapat/hikmah Imam Asy-Syafii jika dalil mengutip ayat Al-Quran.' },
          actionSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: '3 langkah aksi.' },
        },
        required: ['id', 'title', 'category', 'situation', 'pillar', 'dalil', 'actionSteps'],
      },
    },
    quizBank: {
      type: Type.OBJECT,
      properties: {
        mudah: { type: Type.ARRAY, items: quizQuestionSchema, description: '6 soal level mudah.' },
        sedang: { type: Type.ARRAY, items: quizQuestionSchema, description: '6 soal level sedang.' },
        sulit: { type: Type.ARRAY, items: quizQuestionSchema, description: '6 soal HOTS level sulit.' },
      },
      required: ['mudah', 'sedang', 'sulit'],
    },
    games: {
      type: Type.OBJECT,
      properties: {
        sortCategories: {
          type: Type.ARRAY,
          description: 'Tepat 3 kategori permainan sortir sesuai materi, pakai id berurutan: taat, maksiat, musibah.',
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: 'Harus tepat salah satu: taat, maksiat, atau musibah.' },
              label: { type: Type.STRING },
              sublabel: { type: Type.STRING },
              color: { type: Type.STRING, description: 'emerald, sky, atau amber.' },
            },
            required: ['id', 'label', 'sublabel', 'color'],
          },
        },
        sortItems: {
          type: Type.ARRAY,
          description: '9 kartu pernyataan (3 untuk setiap kategori taat, maksiat, musibah).',
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              category: { type: Type.STRING, description: 'Harus tepat salah satu: taat, maksiat, atau musibah.' },
              explanation: { type: Type.STRING },
            },
            required: ['id', 'text', 'category', 'explanation'],
          },
        },
        memoryPairs: {
          type: Type.ARRAY,
          description: '6 pasangan istilah dan definisi/dalil untuk permainan mencocokkan.',
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              term: { type: Type.STRING },
              match: { type: Type.STRING },
            },
            required: ['id', 'term', 'match'],
          },
        },
      },
      required: ['sortCategories', 'sortItems', 'memoryPairs'],
    },
    kesimpulan: {
      type: Type.OBJECT,
      properties: {
        quoteRef: { type: Type.STRING },
        quoteArabic: { type: Type.STRING },
        quoteAyahRefs: { type: Type.ARRAY, items: ayahRefSchema },
        quoteText: { type: Type.STRING },
        quoteTafsirAlMisbah: { type: Type.STRING, description: 'Ringkasan Tafsir Al-Misbah (M. Quraish Shihab) untuk kutipan ayat Al-Quran pada kesimpulan.' },
        quoteImamSyafii: { type: Type.STRING, description: 'Pendapat/hikmah Imam Asy-Syafii terkait kutipan ayat Al-Quran pada kesimpulan.' },
        commitments: { type: Type.ARRAY, items: { type: Type.STRING }, description: '5 poin komitmen siswa.' },
      },
      required: ['quoteRef', 'quoteText', 'commitments'],
    },
    refleksi: {
      type: Type.OBJECT,
      properties: {
        guidingQuestions: {
          type: Type.ARRAY,
          description: '3 pertanyaan panduan refleksi.',
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
            },
            required: ['title', 'prompt'],
          },
        },
        initialNotes: {
          type: Type.ARRAY,
          description: '2 contoh catatan refleksi awal sesuai topik modul.',
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              feeling: { type: Type.STRING },
              message: { type: Type.STRING },
              color: { type: Type.STRING, description: 'emerald atau amber.' },
              timestamp: { type: Type.STRING },
            },
            required: ['id', 'name', 'feeling', 'message', 'color', 'timestamp'],
          },
        },
      },
      required: ['guidingQuestions', 'initialNotes'],
    },
  },
  required: [
    'meta',
    'tujuan',
    'pemantik',
    'materiPengertian',
    'materiMacam',
    'materiHikmah',
    'materiPenerapan',
    'simulasi',
    'quizBank',
    'games',
    'kesimpulan',
    'refleksi',
  ],
};

function sanitizeModuleId(raw: string): string | null {
  if (!/^[a-zA-Z0-9_-]{4,40}$/.test(raw)) return null;
  return raw;
}

function getSafeModulePath(moduleId: string): string | null {
  const safeId = sanitizeModuleId(moduleId);
  if (!safeId) return null;
  const resolved = path.resolve(MODULES_DIR, `${safeId}.json`);
  if (!resolved.startsWith(MODULES_DIR + path.sep)) return null;
  return resolved;
}

function getSafeAssetPath(assetId: string): string | null {
  const safeId = sanitizeModuleId(assetId);
  if (!safeId) return null;
  const resolved = path.resolve(ASSETS_DIR, `${safeId}.json`);
  if (!resolved.startsWith(ASSETS_DIR + path.sep)) return null;
  return resolved;
}

function isValidImageDataUrl(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  if (val === '') return true;
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val) && val.length <= 1_800_000;
}

function cleanSubjectLabel(text: string | undefined): string {
  return (text || '')
    .replace(/\s*\bdan\s+Budi\s+Pekerti\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeParsedCurriculum<T extends { meta?: { subject?: string; subtitle?: string } }>(data: T): T {
  if (data && data.meta) {
    data.meta.subject = cleanSubjectLabel(data.meta.subject);
    data.meta.subtitle = cleanSubjectLabel(data.meta.subtitle);
  }
  return data;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function stripRtfText(rtf: string): string {
  const skipDestinations = new Set([
    'fonttbl',
    'colortbl',
    'stylesheet',
    'info',
    'pict',
    'object',
    'header',
    'footer',
    'headerl',
    'headerr',
    'headerf',
    'footerl',
    'footerr',
    'footerf',
    'footnote',
    'listtable',
    'listoverridetable',
    'rsidtbl',
    'mmathPr',
    'themedata',
    'colorschememapping',
    'latentstyles',
    'datastore',
    'xmlnstbl',
  ]);

  const out: string[] = [];
  const stack: { uc: number; skip: boolean }[] = [{ uc: 1, skip: false }];
  let i = 0;

  while (i < rtf.length) {
    const ch = rtf[i];
    const top = stack[stack.length - 1];

    if (ch === '{') {
      stack.push({ uc: top.uc, skip: top.skip });
      i++;
      continue;
    }

    if (ch === '}') {
      if (stack.length > 1) stack.pop();
      i++;
      continue;
    }

    if (ch === '\\') {
      i++;
      if (i >= rtf.length) break;
      const next = rtf[i];

      if (next === '*' && rtf[i + 1] === '\\') {
        top.skip = true;
        i++;
        continue;
      }

      if (next === '\\' || next === '{' || next === '}') {
        if (!top.skip) out.push(next);
        i++;
        continue;
      }

      if (next === '\'' && i + 2 < rtf.length) {
        const hex = rtf.slice(i + 1, i + 3);
        const code = parseInt(hex, 16);
        if (!Number.isNaN(code) && !top.skip) {
          out.push(String.fromCharCode(code));
        }
        i += 3;
        continue;
      }

      if (next === '\r' || next === '\n') {
        if (!top.skip) out.push('\n');
        i++;
        continue;
      }

      if (next === '~') {
        if (!top.skip) out.push(' ');
        i++;
        continue;
      }

      if (next === '-' || next === '_') {
        if (!top.skip) out.push('-');
        i++;
        continue;
      }

      const wordMatch = /^[a-zA-Z]+(-?\d+)? ?/.exec(rtf.slice(i, i + 32));
      if (wordMatch) {
        const token = wordMatch[0];
        const wordOnly = /^[a-zA-Z]+/.exec(token)?.[0] || '';
        const param = wordMatch[1] ? Number(wordMatch[1]) : undefined;
        i += token.length;

        if (skipDestinations.has(wordOnly)) {
          top.skip = true;
        } else if (wordOnly === 'uc' && param !== undefined) {
          top.uc = param;
        } else if (wordOnly === 'u' && param !== undefined) {
          const code = param < 0 ? param + 65536 : param;
          if (!top.skip) out.push(String.fromCodePoint(code));
          // skip fallback characters
          let skipped = 0;
          while (skipped < top.uc && i < rtf.length && rtf[i] !== '\\' && rtf[i] !== '{' && rtf[i] !== '}') {
            i++;
            skipped++;
          }
        } else if (!top.skip) {
          if (wordOnly === 'par' || wordOnly === 'line') out.push('\n');
          else if (wordOnly === 'tab' || wordOnly === 'cell') out.push('\t');
          else if (wordOnly === 'row') out.push('\n');
        }
        continue;
      }

      i++;
      continue;
    }

    if (!top.skip && ch !== '\r' && ch !== '\n') {
      out.push(ch);
    }
    i++;
  }

  return out
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function stripHtmlOrXmlText(markup: string): string {
  return markup
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|section|article)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(td|th)>/gi, '\t')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractReadableFallbackStrings(buffer: Buffer): string {
  const chunks: string[] = [];
  // Try UTF-16LE runs (common in older binary .doc files)
  const utf16 = buffer.toString('utf16le');
  const utf16Matches = utf16.match(/[A-Za-z0-9À-ÖØ-öø-ÿ\u0600-\u06FF.,;:!?'"()\-/\s]{12,}/g) || [];
  for (const m of utf16Matches) {
    const cleaned = m.replace(/\s+/g, ' ').trim();
    if (cleaned.length >= 12 && /[A-Za-z\u0600-\u06FF]{3,}/.test(cleaned)) {
      chunks.push(cleaned);
    }
  }
  if (chunks.join('\n').length >= 60) {
    return chunks.join('\n');
  }

  // Try Latin1 / UTF-8 printable runs
  const latin = buffer.toString('utf8');
  const latinMatches = latin.match(/[A-Za-z0-9À-ÖØ-öø-ÿ.,;:!?'"()\-/\s]{12,}/g) || [];
  return latinMatches
    .map((m) => m.replace(/\s+/g, ' ').trim())
    .filter((m) => m.length >= 12 && /[A-Za-z]{3,}/.test(m))
    .join('\n');
}

async function extractWordText(buffer: Buffer, ext: string): Promise<string> {
  const isZip = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b;
  const isOle =
    buffer.length >= 8 &&
    buffer[0] === 0xd0 &&
    buffer[1] === 0xcf &&
    buffer[2] === 0x11 &&
    buffer[3] === 0xe0;

  const headText = buffer.subarray(0, Math.min(buffer.length, 2048)).toString('utf8').trimStart();
  const headLower = headText.toLowerCase();

  // 1. RTF file saved with .doc / .docx extension
  if (headText.startsWith('{\\rtf')) {
    return stripRtfText(buffer.toString('latin1'));
  }

  // 2. HTML / MHTML / Word 2003 XML saved with .doc extension
  if (
    headLower.startsWith('<!doctype') ||
    headLower.startsWith('<html') ||
    headLower.startsWith('<?xml') ||
    headLower.includes('<w:worddocument') ||
    headLower.startsWith('mime-version:')
  ) {
    return stripHtmlOrXmlText(buffer.toString('utf8'));
  }

  // 3. OOXML .docx (or .docx mistakenly named .doc)
  if (isZip || ext === '.docx') {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = (result.value || '').trim();
      if (text.length >= 20) return text;
    } catch {
      // fallback to WordExtractor below
    }
  }

  // 4. Legacy binary Word .doc (OLE2 Compound Document) or fallback via WordExtractor
  if (isOle || ext === '.doc' || isZip) {
    try {
      const extractor = new WordExtractor();
      const doc = await extractor.extract(buffer);
      const parts = [
        doc.getHeaders({ includeFooters: false }),
        doc.getBody(),
        doc.getTextboxes({ includeBody: true, includeHeadersAndFooters: false }),
        doc.getFootnotes(),
        doc.getEndnotes(),
      ]
        .map((p) => (p || '').trim())
        .filter(Boolean);

      const combined = parts.join('\n\n').trim();
      if (combined.length >= 20) return combined;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      if (msg.includes('encrypt') || msg.includes('password')) {
        throw new Error('FILE_ENCRYPTED');
      }
      // Fallback to readable string extraction for older Word 95 / damaged OLE headers
      if (isOle) {
        const fallback = extractReadableFallbackStrings(buffer);
        if (fallback.length >= 30) return fallback;
      }
    }
  }

  // 5. Last resort plain-text check (some .doc files are plain text)
  const plainFallback = extractReadableFallbackStrings(buffer);
  return plainFallback;
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    const text = typeof result === 'string' ? result : (result as { text?: string })?.text || '';
    return (text || '').trim();
  } catch {
    return '';
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/modul/:id', (req: Request, res: Response) => {
    const rawId = typeof req.params.id === 'string' ? req.params.id : '';
    const filePath = getSafeModulePath(rawId);
    if (!filePath) {
      res.status(400).json({ error: 'ID modul tidak valid.' });
      return;
    }
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Modul ajar tidak ditemukan atau sudah kedaluwarsa.' });
      return;
    }
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = normalizeParsedCurriculum(JSON.parse(content));
      res.json({ ok: true, curriculum: parsed });
    } catch {
      res.status(500).json({ error: 'Gagal membaca berkas modul tersimpan.' });
    }
  });

  app.get('/api/cert-assets/:id', (req: Request, res: Response) => {
    const rawId = typeof req.params.id === 'string' ? req.params.id : '';
    const filePath = getSafeAssetPath(rawId);
    if (!filePath) {
      res.status(400).json({ error: 'ID aset sertifikat tidak valid.' });
      return;
    }
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Aset TTD/stempel sertifikat tidak ditemukan.' });
      return;
    }
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      res.json({ ok: true, assets: parsed });
    } catch {
      res.status(500).json({ error: 'Gagal membaca aset TTD/stempel tersimpan.' });
    }
  });

  app.post('/api/cert-assets', (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Payload tidak valid.' });
        return;
      }

      const principalSignature = typeof body.principalSignature === 'string' ? body.principalSignature : '';
      const schoolStamp = typeof body.schoolStamp === 'string' ? body.schoolStamp : '';
      const teacherSignature = typeof body.teacherSignature === 'string' ? body.teacherSignature : '';
      const existingAssetId = typeof body.existingAssetId === 'string' ? body.existingAssetId : '';

      const clampNum = (v: unknown, min: number, max: number, fallback: number): number => {
        const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
        return Math.min(max, Math.max(min, Math.round(n)));
      };

      const rawLayout =
        body.layout && typeof body.layout === 'object'
          ? (body.layout as Record<string, Record<string, unknown>>)
          : {};

      const sanitizeTransform = (
        src: Record<string, unknown> | undefined,
        isStamp = false
      ) => ({
        scale: clampNum(src?.scale, 50, 170, 100),
        offsetX: clampNum(src?.offsetX, -60, 60, 0),
        offsetY: clampNum(src?.offsetY, -40, 40, 0),
        rotate: isStamp ? clampNum(src?.rotate, -30, 30, 0) : 0,
        opacity: isStamp ? clampNum(src?.opacity, 35, 100, 90) : 100,
      });

      const layout = {
        principalSignature: sanitizeTransform(rawLayout.principalSignature, false),
        schoolStamp: sanitizeTransform(rawLayout.schoolStamp, true),
        teacherSignature: sanitizeTransform(rawLayout.teacherSignature, false),
      };

      if (
        !isValidImageDataUrl(principalSignature) ||
        !isValidImageDataUrl(schoolStamp) ||
        !isValidImageDataUrl(teacherSignature)
      ) {
        res.status(400).json({ error: 'Format gambar TTD atau stempel tidak valid atau terlalu besar.' });
        return;
      }

      const totalLength = principalSignature.length + schoolStamp.length + teacherSignature.length;
      if (totalLength > 3_500_000) {
        res.status(413).json({ error: 'Ukuran gabungan gambar terlalu besar.' });
        return;
      }

      const safeExisting = sanitizeModuleId(existingAssetId);
      const assetId = safeExisting || `cert_${crypto.randomBytes(5).toString('hex')}`;
      const filePath = getSafeAssetPath(assetId);
      if (!filePath) {
        res.status(400).json({ error: 'Gagal memvalidasi ID penyimpanan.' });
        return;
      }

      const payload = {
        assetId,
        principalSignature,
        schoolStamp,
        teacherSignature,
        layout,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(filePath, JSON.stringify(payload), 'utf8');
      res.json({ ok: true, assetId, assets: payload });
    } catch {
      res.status(500).json({ error: 'Gagal menyimpan aset TTD dan stempel.' });
    }
  });

  app.post('/api/modul/parse', (req: Request, res: Response) => {
    upload.single('file')(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        const msg =
          uploadErr instanceof Error ? uploadErr.message : 'Gagal mengunggah berkas.';
        res.status(400).json({
          error:
            msg.includes('File too large')
              ? 'Ukuran berkas melebihi batas maksimal 15 MB.'
              : msg,
        });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Silakan pilih file Word (.docx) atau PDF terlebih dahulu.' });
        return;
      }

      const ext = path.extname(file.originalname || '').toLowerCase();
      const allowedExts = ['.pdf', '.docx', '.doc', '.txt', '.md'];
      if (!allowedExts.includes(ext)) {
        res.status(400).json({
          error: 'Format tidak didukung. Harap unggah file Word (.docx) atau PDF (.pdf).',
        });
        return;
      }

      let ai: GoogleGenAI;
      try {
        ai = getGeminiClient();
      } catch {
        res.status(500).json({
          error:
            'Kunci API Gemini (GEMINI_API_KEY) belum diatur di panel Settings > Secrets AI Studio.',
        });
        return;
      }

      try {
        const systemInstruction = [
          'Anda adalah pakar perancang kurikulum & media pembelajaran interaktif Kurikulum Merdeka Indonesia.',
          'Tugas Anda: baca seluruh isi Modul Ajar yang diunggah guru dan ubah menjadi JSON lengkap terstruktur berbahasa Indonesia yang akurat, edukatif, dan siap pakai di aplikasi pembelajaran interaktif.',
          'Pastikan seluruh bagian (Tujuan Pembelajaran, Pertanyaan Pemantik, 4 Tab Materi Interaktif, 4 Simulasi Skenario, 18 Soal Kuis 3 Level dengan 4 opsi + pembahasan tiap opsi, Games Sortir & Memory, Kesimpulan, dan Refleksi) benar-benar mencerminkan isi Modul Ajar yang diunggah.',
          'Jika modul ajar membahas Pendidikan Agama Islam / Al-Qur\'an / Hadis, tuliskan nama mata pelajaran cukup sebagai "Pendidikan Agama Islam" (tanpa "dan Budi Pekerti"), sertakan teks Arab berharakat yang benar dan isi ayahRefs (nomor surah & ayat) agar audio bacaan tartil berjalan otomatis, serta WAJIB isi field tafsirAlMisbah (ringkasan penjelasan M. Quraish Shihab dalam Tafsir Al-Misbah yang relevan dengan ayat tersebut) dan imamSyafiiOpinion (pendapat, kaidah fikih/adab, atau hikmah Imam Asy-Syafi\'i yang relevan dengan ayat tersebut) di setiap dalil Al-Qur\'an pada pemantik, materiPengertian, materiMacam, materiHikmah, materiPenerapan, simulasi, maupun quoteTafsirAlMisbah dan quoteImamSyafii di kesimpulan. Jika modul ajar membahas mata pelajaran umum (non-PAI), kosongkan field arabic/arabicScript/surahRef/tafsirAlMisbah/imamSyafiiOpinion/quoteTafsirAlMisbah/quoteImamSyafii dan kosongkan ayahRefs ([]), namun tetap isi 3 pilar/klasifikasi utama di materiMacam, 4 manfaat/konsep di materiHikmah, dan 4 langkah penerapan di materiPenerapan.',
          'Pada bagian quizBank, pastikan tepat ada 6 soal per level (mudah, sedang, sulit), setiap soal punya tepat 4 options dan tepat 4 optionFeedback, serta correctIndex bernilai 0..3.',
          'Pada bagian games.sortCategories, gunakan tepat 3 kategori dengan id berturut-turut: "taat", "maksiat", "musibah" (walau label/sublabel disesuaikan dengan 3 konsep utama modul ajar), dan 9 sortItems (3 per kategori).',
        ].join(' ');

        const userPrompt = `Analisis dan konversikan Modul Ajar berikut (nama file asli: "${file.originalname}") menjadi paket data pembelajaran interaktif yang lengkap sesuai skema JSON.`;

        let contents: unknown;
        if (ext === '.pdf' || file.mimetype === 'application/pdf') {
          let extractedPdfText = '';
          try {
            extractedPdfText = await extractPdfText(file.buffer);
          } catch {
            extractedPdfText = '';
          }

          if (extractedPdfText.length >= 30) {
            const clippedText = extractedPdfText.slice(0, 50000);
            contents = `${userPrompt}\n\n=== ISI MODUL AJAR (PDF) ===\n${clippedText}`;
          } else {
            contents = {
              parts: [
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: file.buffer.toString('base64'),
                  },
                },
                { text: userPrompt },
              ],
            };
          }
        } else if (ext === '.docx' || ext === '.doc') {
          let extractedText = '';
          try {
            extractedText = await extractWordText(file.buffer, ext);
          } catch (extractErr: unknown) {
            const errMsg = extractErr instanceof Error ? extractErr.message : '';
            if (errMsg === 'FILE_ENCRYPTED') {
              res.status(400).json({
                error:
                  'File Word terproteksi kata sandi (encrypted). Harap hapus kunci/password dokumen terlebih dahulu lalu unggah ulang.',
              });
              return;
            }
            throw new Error('Gagal mengekstrak teks dari file Word.');
          }

          if (extractedText.length < 30) {
            res.status(400).json({
              error:
                'Isi teks di dalam file Word terlalu sedikit, kosong, atau berupa gambar hasil scan. Pastikan modul ajar berisi teks atau unggah dalam format PDF.',
            });
            return;
          }

          const clippedText = extractedText.slice(0, 60000);
          contents = `${userPrompt}\n\n=== ISI MODUL AJAR ===\n${clippedText}`;
        } else {
          const textContent = file.buffer.toString('utf8').trim();
          if (textContent.length < 30) {
            res.status(400).json({ error: 'Isi dokumen terlalu singkat untuk diproses.' });
            return;
          }
          contents = `${userPrompt}\n\n=== ISI MODUL AJAR ===\n${textContent.slice(0, 60000)}`;
        }

        const isTransientUpstreamError = (msg: string): boolean => {
          const lower = msg.toLowerCase();
          return (
            lower.includes('429') ||
            lower.includes('resource_exhausted') ||
            lower.includes('503') ||
            lower.includes('unavailable') ||
            lower.includes('high demand') ||
            lower.includes('overloaded') ||
            lower.includes('500') ||
            lower.includes('internal') ||
            lower.includes('504') ||
            lower.includes('deadline_exceeded') ||
            lower.includes('etimedout') ||
            lower.includes('econnreset') ||
            lower.includes('fetch failed')
          );
        };

        const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

        const attempts: { model: string; thinkingLevel?: ThinkingLevel; delayMs: number }[] = [
          { model: 'gemini-3.5-flash-lite', delayMs: 0 },
          { model: 'gemini-3.5-flash-lite', delayMs: 500 },
          { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 800 },
          { model: 'gemini-3.5-flash', delayMs: 1200 },
        ];

        let responseText = '';
        let lastError: unknown = null;

        for (let i = 0; i < attempts.length; i++) {
          const attempt = attempts[i];
          if (attempt.delayMs > 0) {
            await sleep(attempt.delayMs);
          }
          try {
            const response = await ai.models.generateContent({
              model: attempt.model,
              contents: contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
              config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: curriculumResponseSchema,
                ...(attempt.thinkingLevel
                  ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
                  : {}),
              },
            });
            responseText = (response.text ?? '').trim();
            if (responseText) {
              lastError = null;
              break;
            }
          } catch (err: unknown) {
            lastError = err;
            const errMsg = err instanceof Error ? err.message : String(err);
            if (!isTransientUpstreamError(errMsg)) {
              throw err;
            }
            if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
              await sleep(1500);
            }
          }
        }

        if (lastError) {
          throw lastError;
        }

        const rawJson = responseText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();

        if (!rawJson) {
          res.status(502).json({
            error: 'Model tidak mengembalikan respons JSON. Silakan coba unggah kembali.',
          });
          return;
        }

        const parsed = JSON.parse(rawJson);
        const moduleId = `mod_${crypto.randomBytes(5).toString('hex')}`;

        const curriculum = normalizeParsedCurriculum({
          moduleId,
          isCustom: true,
          meta: {
            ...parsed.meta,
            sourceFileName: file.originalname,
          },
          tujuan: Array.isArray(parsed.tujuan) ? parsed.tujuan : [],
          pemantik: Array.isArray(parsed.pemantik) ? parsed.pemantik : [],
          materi: [
            { id: 'pengertian', icon: 'fa-book-open', ...parsed.materiPengertian },
            { id: 'macam', icon: 'fa-cubes', ...parsed.materiMacam },
            { id: 'hikmah', icon: 'fa-gem', ...parsed.materiHikmah },
            { id: 'penerapan', icon: 'fa-seedling', ...parsed.materiPenerapan },
          ],
          simulasi: Array.isArray(parsed.simulasi) ? parsed.simulasi : [],
          quizBank: {
            mudah: Array.isArray(parsed.quizBank?.mudah) ? parsed.quizBank.mudah : [],
            sedang: Array.isArray(parsed.quizBank?.sedang) ? parsed.quizBank.sedang : [],
            sulit: Array.isArray(parsed.quizBank?.sulit) ? parsed.quizBank.sulit : [],
          },
          games: {
            sortCategories: parsed.games?.sortCategories || [],
            sortItems: parsed.games?.sortItems || [],
            memoryPairs: parsed.games?.memoryPairs || [],
          },
          kesimpulan: parsed.kesimpulan,
          refleksi: parsed.refleksi,
        });

        const savePath = getSafeModulePath(moduleId);
        if (savePath) {
          fs.writeFileSync(savePath, JSON.stringify(curriculum), 'utf8');
        }

        res.json({ ok: true, curriculum });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        if (message.includes('403') || message.includes('PERMISSION_DENIED')) {
          res.status(403).json({
            error:
              'Akses API Gemini ditolak (403). Periksa GEMINI_API_KEY di panel Settings > Secrets.',
          });
          return;
        }
        if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
          res.status(429).json({
            error: 'Kuota permintaan API Gemini sedang penuh (429). Silakan tunggu sebentar dan coba lagi.',
          });
          return;
        }
        if (
          message.includes('503') ||
          message.toUpperCase().includes('UNAVAILABLE') ||
          message.toLowerCase().includes('high demand')
        ) {
          res.status(503).json({
            error:
              'Layanan AI sedang padat sementara (503). Sistem sudah mencoba ulang otomatis, silakan tunggu beberapa detik lalu klik "Coba Proses Lagi".',
          });
          return;
        }
        res.status(500).json({
          error: `Gagal memproses modul ajar: ${message}`,
        });
      }
    });
  });

  // Error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const msg = err instanceof Error ? err.message : 'Terjadi kesalahan pada server.';
    res.status(500).json({ error: msg });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
