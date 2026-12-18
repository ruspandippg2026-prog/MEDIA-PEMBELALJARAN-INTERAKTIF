export const CERT_ASSETS_STORAGE_KEY = 'pai_xii_cert_assets_v1';
export const CERT_ASSETS_UPDATED_EVENT = 'pai-cert-assets-updated';

export interface SlotTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  rotate: number;
  opacity: number;
}

export interface CertAssetsLayout {
  principalSignature: SlotTransform;
  schoolStamp: SlotTransform;
  teacherSignature: SlotTransform;
}

export interface CertAssets {
  assetId?: string;
  principalSignature: string;
  schoolStamp: string;
  teacherSignature: string;
  layout: CertAssetsLayout;
}

export const DEFAULT_CERT_LAYOUT: CertAssetsLayout = {
  principalSignature: { scale: 100, offsetX: 0, offsetY: 0, rotate: 0, opacity: 100 },
  schoolStamp: { scale: 100, offsetX: 0, offsetY: 0, rotate: 0, opacity: 90 },
  teacherSignature: { scale: 100, offsetX: 0, offsetY: 0, rotate: 0, opacity: 100 },
};

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v)
    ? Math.min(max, Math.max(min, Math.round(v)))
    : fallback;
}

export function normalizeSlotTransform(
  raw: Partial<SlotTransform> | undefined,
  defaults: SlotTransform
): SlotTransform {
  return {
    scale: clampNum(raw?.scale, 50, 170, defaults.scale),
    offsetX: clampNum(raw?.offsetX, -60, 60, defaults.offsetX),
    offsetY: clampNum(raw?.offsetY, -40, 40, defaults.offsetY),
    rotate: clampNum(raw?.rotate, -30, 30, defaults.rotate),
    opacity: clampNum(raw?.opacity, 35, 100, defaults.opacity),
  };
}

export function normalizeCertLayout(raw?: Partial<CertAssetsLayout>): CertAssetsLayout {
  return {
    principalSignature: normalizeSlotTransform(
      raw?.principalSignature,
      DEFAULT_CERT_LAYOUT.principalSignature
    ),
    schoolStamp: normalizeSlotTransform(raw?.schoolStamp, DEFAULT_CERT_LAYOUT.schoolStamp),
    teacherSignature: normalizeSlotTransform(
      raw?.teacherSignature,
      DEFAULT_CERT_LAYOUT.teacherSignature
    ),
  };
}

const EMPTY_ASSETS: CertAssets = {
  assetId: undefined,
  principalSignature: '',
  schoolStamp: '',
  teacherSignature: '',
  layout: DEFAULT_CERT_LAYOUT,
};

export function loadCertAssets(): CertAssets {
  if (typeof window === 'undefined') return EMPTY_ASSETS;
  try {
    const raw = localStorage.getItem(CERT_ASSETS_STORAGE_KEY);
    if (!raw) return EMPTY_ASSETS;
    const parsed = JSON.parse(raw) as Partial<CertAssets>;
    return {
      assetId: typeof parsed.assetId === 'string' && parsed.assetId ? parsed.assetId : undefined,
      principalSignature: typeof parsed.principalSignature === 'string' ? parsed.principalSignature : '',
      schoolStamp: typeof parsed.schoolStamp === 'string' ? parsed.schoolStamp : '',
      teacherSignature: typeof parsed.teacherSignature === 'string' ? parsed.teacherSignature : '',
      layout: normalizeCertLayout(parsed.layout),
    };
  } catch {
    return EMPTY_ASSETS;
  }
}

export function saveCertAssetsLocal(assets: Partial<CertAssets>): CertAssets {
  const normalized: CertAssets = {
    assetId: assets.assetId || undefined,
    principalSignature: assets.principalSignature || '',
    schoolStamp: assets.schoolStamp || '',
    teacherSignature: assets.teacherSignature || '',
    layout: normalizeCertLayout(assets.layout),
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CERT_ASSETS_STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new Event(CERT_ASSETS_UPDATED_EVENT));
    } catch {
      // ignore quota errors if any
    }
  }
  return normalized;
}

export async function saveAndSyncCertAssets(assets: CertAssets): Promise<CertAssets> {
  const savedLocal = saveCertAssetsLocal(assets);
  const hasAnyImage =
    Boolean(savedLocal.principalSignature) ||
    Boolean(savedLocal.schoolStamp) ||
    Boolean(savedLocal.teacherSignature);

  if (!hasAnyImage) {
    return saveCertAssetsLocal({ ...savedLocal, assetId: undefined });
  }

  try {
    const res = await fetch('/api/cert-assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        existingAssetId: savedLocal.assetId || '',
        principalSignature: savedLocal.principalSignature,
        schoolStamp: savedLocal.schoolStamp,
        teacherSignature: savedLocal.teacherSignature,
        layout: savedLocal.layout,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { assetId?: string };
      if (data.assetId) {
        return saveCertAssetsLocal({ ...savedLocal, assetId: data.assetId });
      }
    }
  } catch {
    // offline/local fallback remains in localStorage
  }

  return savedLocal;
}

function getCertIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const searchParams = new URLSearchParams(window.location.search);
  const fromSearch = searchParams.get('cert');
  if (fromSearch && /^[a-zA-Z0-9_-]{4,40}$/.test(fromSearch)) return fromSearch;

  const rawHash = window.location.hash.replace(/^#/, '');
  if (rawHash) {
    const hashQuery = rawHash.startsWith('guru&')
      ? rawHash.slice(5)
      : rawHash.startsWith('?')
      ? rawHash.slice(1)
      : rawHash;
    const hashParams = new URLSearchParams(hashQuery);
    const fromHash = hashParams.get('cert');
    if (fromHash && /^[a-zA-Z0-9_-]{4,40}$/.test(fromHash)) return fromHash;
  }
  return null;
}

export async function hydrateCertAssetsFromUrl(): Promise<CertAssets | null> {
  const certId = getCertIdFromUrl();
  if (!certId) return null;

  try {
    const res = await fetch(`/api/cert-assets/${encodeURIComponent(certId)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      assets?: {
        assetId?: string;
        principalSignature?: string;
        schoolStamp?: string;
        teacherSignature?: string;
        layout?: Partial<CertAssetsLayout>;
      };
    };
    if (data.ok && data.assets) {
      return saveCertAssetsLocal({
        assetId: data.assets.assetId || certId,
        principalSignature: data.assets.principalSignature || '',
        schoolStamp: data.assets.schoolStamp || '',
        teacherSignature: data.assets.teacherSignature || '',
        layout: normalizeCertLayout(data.assets.layout),
      });
    }
  } catch {
    // ignore network failure
  }
  return null;
}
