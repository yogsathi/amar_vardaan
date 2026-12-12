'use client';

import React, { useState } from 'react';
import { Share2, Copy, Check } from 'lucide-react';

export function ShareBar({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-y border-neutral-200 py-3">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 mr-1">
        <Share2 className="h-3.5 w-3.5 text-[#c8102e]" />
        Share:
      </span>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
      >
        Facebook
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
      >
        X / Twitter
      </a>
      <a
        href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
      >
        LinkedIn
      </a>
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
      >
        WhatsApp
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded bg-neutral-900 px-3 py-1 text-xs font-semibold text-white hover:bg-[#c8102e]"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? 'Copied!' : 'Copy Link'}
      </button>
    </div>
  );
}
