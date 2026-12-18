export type QuranAudioStatus = 'idle' | 'loading' | 'playing';

export interface AyahTrack {
  primary: string;
  fallback?: string;
}

interface AudioState {
  activeId: string | null;
  status: QuranAudioStatus;
  playbackRate: number;
  notice: string | null;
}

type Listener = (state: AudioState) => void;

class QuranAudioManager {
  private audio: HTMLAudioElement | null = null;
  private queue: AyahTrack[] = [];
  private queueIndex = 0;
  private state: AudioState = {
    activeId: null,
    status: 'idle',
    playbackRate: 1.0,
    notice: null,
  };
  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn({ ...this.state }));
  }

  setPlaybackRate(rate: number) {
    this.state.playbackRate = rate;
    if (this.audio) {
      this.audio.playbackRate = rate;
    }
    this.emit();
  }

  stop() {
    if (this.audio) {
      this.audio.onplaying = null;
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.queue = [];
    this.queueIndex = 0;
    this.state = {
      ...this.state,
      activeId: null,
      status: 'idle',
      notice: null,
    };
    this.emit();
  }

  private pickArabicVoice(): SpeechSynthesisVoice | undefined {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'))
    );
  }

  speakArabicPhrase(id: string, arabicText: string) {
    this.stop();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.state = { ...this.state, activeId: id, status: 'idle', notice: 'Audio Arab belum didukung di peramban ini.' };
      this.emit();
      return;
    }

    const arVoice = this.pickArabicVoice();
    if (!arVoice) {
      this.state = {
        ...this.state,
        activeId: id,
        status: 'idle',
        notice: 'Suara Arab perangkat belum terpasang; dengarkan bacaan Qari pada ayat Al-Qur\'an di bawah.',
      };
      this.emit();
      return;
    }

    const cleanText = arabicText.replace(/۝|۞|ۚ|ۗ/g, ' ').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = arVoice;
    utterance.lang = arVoice.lang;
    utterance.rate = 0.78;
    utterance.pitch = 1;

    this.state = { ...this.state, activeId: id, status: 'playing', notice: null };
    this.emit();

    utterance.onend = () => {
      this.state = { ...this.state, activeId: null, status: 'idle', notice: null };
      this.emit();
    };
    utterance.onerror = () => {
      this.state = { ...this.state, activeId: null, status: 'idle', notice: null };
      this.emit();
    };

    window.speechSynthesis.speak(utterance);
  }

  toggle(id: string, tracks: AyahTrack[] | undefined, arabicText: string) {
    if (this.state.activeId === id && this.state.status !== 'idle') {
      this.stop();
      return;
    }

    if (!tracks || tracks.length === 0) {
      this.speakArabicPhrase(id, arabicText);
      return;
    }

    this.stop();
    this.queue = [...tracks];
    this.queueIndex = 0;
    this.state = { ...this.state, activeId: id, status: 'loading', notice: null };
    this.emit();

    this.playTrack(id, false, arabicText);
  }

  private playTrack(id: string, useFallback: boolean, arabicText: string) {
    if (this.state.activeId !== id) return;
    if (this.queueIndex >= this.queue.length) {
      this.stop();
      return;
    }

    const track = this.queue[this.queueIndex];
    const url = useFallback ? track.fallback : track.primary;
    if (!url) {
      this.speakArabicPhrase(id, arabicText);
      return;
    }

    const el = new Audio(url);
    el.preload = 'auto';
    el.playbackRate = this.state.playbackRate;
    this.audio = el;

    el.onplaying = () => {
      if (this.state.activeId === id) {
        el.playbackRate = this.state.playbackRate;
        this.state = { ...this.state, activeId: id, status: 'playing', notice: null };
        this.emit();
      }
    };

    el.onended = () => {
      if (this.state.activeId !== id) return;
      this.queueIndex += 1;
      if (this.queueIndex < this.queue.length) {
        this.playTrack(id, false, arabicText);
      } else {
        this.stop();
      }
    };

    el.onerror = () => {
      if (this.state.activeId !== id) return;
      if (!useFallback && track.fallback) {
        this.playTrack(id, true, arabicText);
      } else {
        this.speakArabicPhrase(id, arabicText);
      }
    };

    el.play().catch(() => {
      if (this.state.activeId !== id) return;
      if (!useFallback && track.fallback) {
        this.playTrack(id, true, arabicText);
      } else {
        this.speakArabicPhrase(id, arabicText);
      }
    });
  }
}

export const quranAudio = new QuranAudioManager();
