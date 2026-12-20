export function extractYouTubeId(url: string): string | null {
  if (!url || url.includes('dQw4w9WgXcQ')) return null;
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').split('/')[0];
      return id || null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) {
        return u.pathname.replace('/embed/', '').split('/')[0] || null;
      }
      if (u.pathname.startsWith('/shorts/')) {
        return u.pathname.replace('/shorts/', '').split('/')[0] || null;
      }
      if (u.pathname.startsWith('/live/')) {
        return u.pathname.replace('/live/', '').split('/')[0] || null;
      }
      return u.searchParams.get('v') || null;
    }
    return null;
  } catch {
    return null;
  }
}

export function toYouTubeEmbedUrl(url: string, autoplay = false): string | null {
  const id = extractYouTubeId(url);
  if (!id) return null;
  return autoplay
    ? `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0`
    : `https://www.youtube.com/embed/${id}?playsinline=1&rel=0`;
}

export function toYouTubeThumbnail(url: string): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}
