'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { Video, VideoOff, Radio, Save, ExternalLink, Tv } from 'lucide-react';

interface LiveBroadcastState {
  isLive: boolean;
  reporterName: string;
  location: string;
  headline: string;
  tickerText: string;
  viewerCount: number;
  streamUrl: string;
}

export default function AdminLiveStudioPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [previewMode, setPreviewMode] = useState<'camera' | 'url'>('camera');
  const [cameraOn, setCameraOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [camError, setCamError] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState<LiveBroadcastState>({
    isLive: false,
    reporterName: 'Amar Vardan Bureau',
    location: 'Lucknow, Uttar Pradesh',
    headline: 'Ground Report: Live Broadcast',
    tickerText: 'Breaking: Amar Vardan Magazine Live Desk',
    viewerCount: 1200,
    streamUrl: '',
  });

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data.settings?.liveBroadcast) {
          setForm(d.data.settings.liveBroadcast);
        }
      });
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      fetch('/api/live-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stop: true }),
      }).catch(() => {});
    };
  }, []);

  // Push live studio camera/screen frames to /api/live-frame while On Air
  useEffect(() => {
    if (!form.isLive || !cameraOn) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    const pushFrame = () => {
      const video = videoRef.current;
      if (!video || !ctx || video.readyState < 2) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = canvas.toDataURL('image/jpeg', 0.65);
      fetch('/api/live-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frame }),
      }).catch(() => {});
    };

    pushFrame();
    const timer = setInterval(pushFrame, 650);
    return () => clearInterval(timer);
  }, [form.isLive, cameraOn]);

  const startCamera = async () => {
    setCamError('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamError('Camera API requires HTTPS or localhost. Use Stream Feed URL instead.');
      return;
    }
    try {
      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } catch {
        // Fallback to video-only if microphone is missing or denied
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraOn(true);
      setPreviewMode('camera');
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setCamError(
          'Camera permission denied. Click the 🔒 icon in your browser address bar → Allow Camera & Mic, then try again.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setCamError(
          'No webcam found on this device. Click "Share Screen" below or switch to "Stream Feed URL".'
        );
      } else {
        setCamError('Could not start camera. Try "Share Screen" or "Stream Feed URL".');
      }
    }
  };

  const startScreenShare = async () => {
    setCamError('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getDisplayMedia) {
      setCamError('Screen sharing is not supported in this browser.');
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraOn(true);
      setPreviewMode('camera');
    } catch {
      setCamError('Screen share cancelled or blocked.');
    }
  };

  const startRecording = (mediaStream: MediaStream) => {
    try {
      chunksRef.current = [];
      const recorder = new MediaRecorder(mediaStream, { mimeType: 'video/webm' });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        setIsRecording(false);
        if (chunksRef.current.length === 0) return;
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const file = new File([blob], `live-recording-${Date.now()}.webm`, {
          type: 'video/webm',
        });
        const fd = new FormData();
        fd.append('file', file);
        fd.append('title', form.headline || 'Live Broadcast Recording');
        const uploadRes = await fetch('/api/media', { method: 'POST', body: fd });
        const uploadData = await uploadRes.json();
        if (uploadData.success && uploadData.data.media) {
          await fetch('/api/gallery', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: form.headline || 'Live Broadcast Recording',
              type: 'video',
              thumbnailUrl:
                'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
              mediaUrl: uploadData.data.media.url,
              description: `Recorded live by ${form.reporterName || 'Amar Vardan Bureau'} (${form.location || 'Lucknow'})`,
            }),
          });
          setMsg('Live broadcast ended & recording automatically saved to Video Gallery!');
        }
      };
      recorder.start(1000);
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      // MediaRecorder fallback if unsupported
    }
  };

  const stopCamera = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
    fetch('/api/live-frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stop: true }),
    }).catch(() => {});
  };

  const saveBroadcast = async (overrideLive?: boolean) => {
    setSaving(true);
    setMsg('');
    const nextState =
      overrideLive !== undefined ? { ...form, isLive: overrideLive } : form;
    setForm(nextState);

    if (overrideLive === true && streamRef.current && !isRecording) {
      startRecording(streamRef.current);
    } else if (overrideLive === false) {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      fetch('/api/live-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stop: true }),
      }).catch(() => {});
    }

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          liveBroadcast: nextState,
          'headerSettings.liveStreamTitle': nextState.headline,
          ...(nextState.streamUrl
            ? { 'headerSettings.liveStreamUrl': nextState.streamUrl }
            : {}),
        }),
      });
      const data = await res.json();
      setMsg(data.success ? 'Live broadcast details updated!' : data.error || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Top 1-Click Instant Live Banner (matching screenshot) */}
        <div className="rounded-xl bg-neutral-950 p-5 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              <Radio className="h-3 w-3" /> 1-CLICK INSTANT LIVE
            </span>
            <h1 className="mt-2 font-serif text-xl sm:text-2xl font-black">
              Live Broadcast Studio &amp; Stream Control
            </h1>
            <p className="mt-1 text-xs text-neutral-400">
              Preview your studio camera or configure an external live stream feed for the public Live TV page.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={cameraOn ? stopCamera : startCamera}
              className="inline-flex items-center gap-2 rounded-lg bg-[#c8102e] px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#9e0c24]"
            >
              {cameraOn ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
              {cameraOn ? 'Turn Off Camera' : 'Turn On Camera & Go Live'}
            </button>
            <Link
              href="/breaking"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-4 py-2.5 text-xs font-bold text-neutral-200 hover:border-white hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Live Page
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Studio Preview Player */}
          <div className="lg:col-span-7 rounded-xl border border-neutral-200 bg-neutral-950 p-4 text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase ${
                  form.isLive
                    ? 'bg-[#c8102e] text-white'
                    : 'bg-neutral-800 text-neutral-300'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    form.isLive ? 'bg-white animate-pulse' : 'bg-neutral-500'
                  }`}
                />
                {form.isLive ? 'ON AIR • LIVE' : 'OFF AIR'}
                {isRecording && ' • REC'}
              </span>

              <div className="inline-flex rounded-lg bg-neutral-900 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewMode('camera')}
                  className={`rounded-md px-3 py-1 ${
                    previewMode === 'camera' ? 'bg-[#c8102e] text-white' : 'text-neutral-400'
                  }`}
                >
                  Camera &amp; Mic
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('url')}
                  className={`rounded-md px-3 py-1 ${
                    previewMode === 'url' ? 'bg-[#c8102e] text-white' : 'text-neutral-400'
                  }`}
                >
                  Stream Feed URL
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black flex items-center justify-center border border-neutral-800">
              {previewMode === 'camera' ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`h-full w-full object-cover ${cameraOn ? 'block' : 'hidden'}`}
                  />
                  {!cameraOn && (
                    <div className="text-center p-6 space-y-3">
                      <VideoOff className="mx-auto h-10 w-10 text-neutral-500" />
                      <p className="text-sm font-bold text-neutral-300">Camera is Off</p>
                      <p className="text-xs text-neutral-500">
                        Click below to turn on your studio camera &amp; mic for live preview.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={startCamera}
                          className="rounded border border-neutral-700 px-4 py-2 text-xs font-bold text-white hover:border-[#c8102e]"
                        >
                          Turn On Camera
                        </button>
                        <button
                          type="button"
                          onClick={startScreenShare}
                          className="rounded border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-bold text-neutral-200 hover:border-[#c8102e]"
                        >
                          Share Screen
                        </button>
                      </div>
                      {camError && <p className="text-xs text-red-400 max-w-md mx-auto">{camError}</p>}
                    </div>
                  )}
                </>
              ) : form.streamUrl ? (
                <iframe
                  src={form.streamUrl}
                  title="Stream Preview"
                  className="h-full w-full"
                  allowFullScreen
                />
              ) : (
                <div className="text-center p-6 text-neutral-400 text-xs">
                  <Tv className="mx-auto h-8 w-8 mb-2 text-neutral-500" />
                  Paste a YouTube Live / Vimeo / Stream Embed URL in the right panel to preview.
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={cameraOn ? stopCamera : startCamera}
                className="inline-flex items-center gap-2 rounded bg-neutral-800 px-4 py-2 text-xs font-bold text-white hover:bg-neutral-700"
              >
                <Video className="h-4 w-4" />
                {cameraOn ? 'Stop Camera' : 'Start Camera'}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveBroadcast(!form.isLive)}
                className={`inline-flex items-center gap-2 rounded px-5 py-2 text-xs font-bold uppercase text-white ${
                  form.isLive
                    ? 'bg-neutral-700 hover:bg-neutral-600'
                    : 'bg-[#c8102e] hover:bg-[#9e0c24]'
                }`}
              >
                <Radio className="h-4 w-4" />
                {form.isLive ? 'End Live Broadcast' : 'Go Live Now'}
              </button>
            </div>
          </div>

          {/* Right: Broadcast Details Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveBroadcast();
            }}
            className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h2 className="font-serif text-lg font-bold text-neutral-950">
                Broadcast Details (Live Info)
              </h2>
              <label className="flex items-center gap-1.5 text-xs font-bold text-neutral-700">
                <input
                  type="checkbox"
                  checked={!form.isLive}
                  onChange={(e) => setForm({ ...form, isLive: !e.target.checked })}
                />
                Off Air
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">
                  Reporter Name
                </label>
                <input
                  type="text"
                  value={form.reporterName}
                  onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">
                  Location / Bureau
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">
                Live News Headline
              </label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">
                Stream Embed URL (YouTube Live / Vimeo / Stream)
              </label>
              <input
                type="text"
                value={form.streamUrl}
                onChange={(e) => setForm({ ...form, streamUrl: e.target.value })}
                placeholder="https://www.youtube.com/embed/..."
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">
                Live Player Ticker
              </label>
              <textarea
                rows={2}
                value={form.tickerText}
                onChange={(e) => setForm({ ...form, tickerText: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">
                Live Viewer Counter
              </label>
              <input
                type="number"
                min={0}
                value={form.viewerCount}
                onChange={(e) => setForm({ ...form, viewerCount: Number(e.target.value) || 0 })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            {msg && (
              <p className="rounded bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800">
                {msg}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save & Update Live'}
            </button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
