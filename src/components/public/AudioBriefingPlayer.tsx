'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';

export function AudioBriefingPlayer({
  title,
  audioUrl,
  fallbackHeadlines = [],
}: {
  title: string;
  audioUrl?: string;
  fallbackHeadlines?: string[];
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 120);
    const onEnd = () => setPlaying(false);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnd);
    };
  }, []);

  const togglePlay = () => {
    if (audioUrl && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
      return;
    }

    // Fallback: Web Speech API news briefing if no MP3 URL is configured yet
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (playing) {
        window.speechSynthesis.cancel();
        setPlaying(false);
      } else {
        window.speechSynthesis.cancel();
        const script =
          fallbackHeadlines.length > 0
            ? `Amar Vardan Magazine Top News Briefing. ${fallbackHeadlines.join('. Next story: ')}`
            : `${title}. Welcome to Amar Vardan Magazine.`;
        const utterance = new SpeechSynthesisUtterance(script);
        utterance.lang = 'en-IN';
        utterance.onend = () => setPlaying(false);
        window.speechSynthesis.speak(utterance);
        setPlaying(true);
      }
    }
  };

  const skip = (delta: number) => {
    if (audioRef.current && audioUrl) {
      audioRef.current.currentTime = Math.max(
        0,
        Math.min(duration, audioRef.current.currentTime + delta)
      );
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !muted;
    }
    setMuted(!muted);
  };

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="mt-5 rounded-xl border border-red-100 bg-red-50/60 p-4">
      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="metadata" />}
      <p className="text-xs font-extrabold text-neutral-900">{title}</p>
      <div className="mt-3 flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={() => skip(-10)}
          className="text-neutral-700 hover:text-[#c8102e]"
          title="Rewind 10s"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause briefing' : 'Play briefing'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c8102e] text-white shadow hover:bg-[#9e0c24]"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={() => skip(10)}
          className="text-neutral-700 hover:text-[#c8102e]"
          title="Forward 10s"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={toggleMute}
          className="text-neutral-700 hover:text-[#c8102e]"
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <span className="text-[11px] font-semibold text-neutral-600 tabular-nums">
          {fmt(currentTime)}
        </span>
        <div className="relative h-1.5 flex-1 rounded-full bg-red-200 overflow-hidden">
          <div
            className="h-full bg-[#c8102e] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-[11px] font-semibold text-neutral-600 tabular-nums">
          {fmt(duration)}
        </span>
      </div>
    </div>
  );
}
