import React, { useEffect, useState } from 'react';
import { AyahTrack, quranAudio, QuranAudioStatus } from '../utils/quranAudio';

interface QuranAudioButtonProps {
  audioId: string;
  arabicText: string;
  tracks?: AyahTrack[];
  label?: string;
  variant?: 'dark' | 'light' | 'compact';
  showSpeedToggle?: boolean;
}

export const QuranAudioButton: React.FC<QuranAudioButtonProps> = ({
  audioId,
  arabicText,
  tracks,
  label = 'Putar Tartil',
  variant = 'dark',
  showSpeedToggle = true,
}) => {
  const [status, setStatus] = useState<QuranAudioStatus>('idle');
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = quranAudio.subscribe((state) => {
      setPlaybackRate(state.playbackRate);
      if (state.activeId === audioId) {
        setStatus(state.status);
        setNotice(state.notice);
      } else {
        setStatus('idle');
        setNotice(null);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [audioId]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    quranAudio.toggle(audioId, tracks, arabicText);
  };

  const handleToggleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextRate = playbackRate === 1.0 ? 0.85 : 1.0;
    quranAudio.setPlaybackRate(nextRate);
  };

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';

  if (variant === 'compact') {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={handleClick}
          title={isPlaying ? 'Hentikan bacaan' : 'Dengarkan pelafalan Arab'}
          className={`bouncy-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 ${
            isPlaying
              ? 'bg-emerald-600 text-white'
              : 'bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          <i
            className={`fa-solid ${
              isLoading ? 'fa-spinner fa-spin' : isPlaying ? 'fa-stop' : 'fa-volume-high'
            }`}
          ></i>
          <span>{isLoading ? 'Memuat' : isPlaying ? 'Henti' : 'Dengar'}</span>
        </button>
        {notice && <span className="text-[10px] text-amber-800 font-semibold text-right max-w-[180px]">{notice}</span>}
      </div>
    );
  }

  if (variant === 'light') {
    return (
      <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={handleClick}
          className={`bouncy-btn inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            isPlaying
              ? 'bg-amber-400 text-slate-900'
              : 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
          }`}
        >
          <i
            className={`fa-solid ${
              isLoading ? 'fa-spinner fa-spin' : isPlaying ? 'fa-stop' : 'fa-volume-high'
            }`}
          ></i>
          <span>{isLoading ? 'Memuat Tartil...' : isPlaying ? 'Hentikan' : label}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="inline-flex flex-wrap items-center gap-2">
        {showSpeedToggle && tracks && tracks.length > 0 && (
          <button
            type="button"
            onClick={handleToggleSpeed}
            title="Ubah tempo bacaan tartil"
            className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-800/90 hover:bg-emerald-700 text-emerald-100 border border-emerald-600/60 cursor-pointer tabular-nums"
          >
            {playbackRate === 0.85 ? '0.85x Pelan' : '1.0x Tartil'}
          </button>
        )}

        <button
          type="button"
          onClick={handleClick}
          className={`bouncy-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors shrink-0 ${
            isPlaying
              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              : 'bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-500/50'
          }`}
        >
          <i
            className={`fa-solid ${
              isLoading ? 'fa-spinner fa-spin' : isPlaying ? 'fa-stop' : 'fa-volume-high'
            }`}
          ></i>
          <span>{isLoading ? 'Memuat Tartil...' : isPlaying ? 'Hentikan Bacaan' : label}</span>
        </button>
      </div>
      {notice && <span className="text-[11px] text-amber-200 font-semibold">{notice}</span>}
    </div>
  );
};
