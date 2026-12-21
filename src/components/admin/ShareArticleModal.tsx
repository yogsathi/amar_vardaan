'use client';

import React, { useEffect, useState } from 'react';
import { X, Copy, Check, Share2, ExternalLink, Pencil, Send } from 'lucide-react';

export interface ShareableArticle {
  _id: string;
  title: string;
  slug: string;
  featuredImage?: string;
  category?: { name: string };
}

interface SocialChannels {
  whatsapp: string;
  facebook: string;
  instagram: string;
  x: string;
  telegram: string;
}

const DEFAULT_CHANNELS: SocialChannels = {
  whatsapp: 'https://whatsapp.com/channel/',
  facebook: 'https://www.facebook.com/',
  instagram: 'https://www.instagram.com/',
  x: 'https://x.com/',
  telegram: 'https://t.me/',
};

export function ShareArticleModal({
  article,
  onClose,
}: {
  article: ShareableArticle | null;
  onClose: () => void;
}) {
  const [channels, setChannels] = useState<SocialChannels>(DEFAULT_CHANNELS);
  const [editingKey, setEditingKey] = useState<keyof SocialChannels | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('av_admin_share_channels');
      if (saved) {
        setChannels({ ...DEFAULT_CHANNELS, ...JSON.parse(saved) });
      }
    } catch {
      // ignore
    }
  }, []);

  if (!article) return null;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://amarvardan.com';
  const articleUrl = `${origin}/news/${article.slug}`;
  const shareText = `${article.title}\n\nपूरी खबर पढ़ें: ${articleUrl}`;

  const saveChannel = (key: keyof SocialChannels, val: string) => {
    const next = { ...channels, [key]: val.trim() || DEFAULT_CHANNELS[key] };
    setChannels(next);
    try {
      localStorage.setItem('av_admin_share_channels', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleBroadcastAll = () => {
    copyText(shareText, 'broadcast');
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      '_blank',
      'noopener,noreferrer'
    );
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(articleUrl)}`,
      '_blank',
      'noopener,noreferrer'
    );
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(article.title)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const renderChannelRow = ({
    keyName,
    iconBg,
    iconText,
    title,
    urlLabel,
    actions,
  }: {
    keyName: keyof SocialChannels;
    iconBg: string;
    iconText: string;
    title: string;
    urlLabel: string;
    actions: React.ReactNode;
  }) => {
    const isEditing = editingKey === keyName;
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white ${iconBg}`}
          >
            {iconText}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-neutral-900">{title}</p>
            {isEditing ? (
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="url"
                  value={channels[keyName]}
                  onChange={(e) => saveChannel(keyName, e.target.value)}
                  className="w-full rounded border border-neutral-300 px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setEditingKey(null)}
                  className="rounded bg-neutral-900 px-2 py-1 text-[11px] font-bold text-white"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                <span className="truncate max-w-[200px]">
                  {urlLabel}: {channels[keyName]}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingKey(keyName)}
                  className="inline-flex items-center gap-0.5 font-semibold text-amber-600 hover:underline shrink-0"
                >
                  <Pencil className="h-3 w-3" /> बदलें (Change)
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-neutral-950">
              <Share2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-neutral-950">
                सोशल मीडिया पर साझा करें (Share to Social Media)
              </h2>
              <p className="text-xs text-neutral-500">
                लिंक बदलें और सीधे उसी लिंक/कम्यूनिटी पर खबर शेयर करें:
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Article Preview */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
            <div className="flex items-center gap-3 min-w-0">
              {article.featuredImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={article.featuredImage}
                  alt={article.title}
                  className="h-14 w-20 shrink-0 rounded-lg object-cover border"
                />
              )}
              <div className="min-w-0">
                {article.category?.name && (
                  <span className="text-[10px] font-bold uppercase text-[#c8102e]">
                    {article.category.name}
                  </span>
                )}
                <p className="text-sm font-bold text-neutral-950 line-clamp-2">{article.title}</p>
                <p className="text-[11px] text-neutral-500 truncate">{articleUrl}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyText(articleUrl, 'link')}
              className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-800 hover:border-[#c8102e]"
            >
              {copiedKey === 'link' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> कॉपी हुआ
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> लिंक
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-neutral-600">
              चैनल्स व लिंक्स (सीधे इसी लिंक पर शेयर होगा):
            </span>
            <span className="text-amber-700 font-medium">
              * &lsquo;बदलें&rsquo; दबाकर कोई भी नया लिंक डाल सकते हैं
            </span>
          </div>

          <div className="space-y-2.5">
            {renderChannelRow({
              keyName: 'whatsapp',
              iconBg: 'bg-emerald-500',
              iconText: 'WA',
              title: 'व्हाट्सएप कम्यूनिटी / ग्रुप (WhatsApp)',
              urlLabel: 'लिंक',
              actions: (
                <>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
                  >
                    चैट शेयर
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(shareText, 'wa');
                      window.open(channels.whatsapp, '_blank', 'noopener,noreferrer');
                    }}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    {copiedKey === 'wa' ? 'कॉपी हो गया ✓' : 'कम्यूनिटी पर शेयर करें'}
                  </button>
                </>
              ),
            })}

            {renderChannelRow({
              keyName: 'facebook',
              iconBg: 'bg-[#1877f2]',
              iconText: 'f',
              title: 'फेसबुक पेज / ग्रुप (Facebook)',
              urlLabel: 'पेज/लिंक',
              actions: (
                <>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
                  >
                    सामान्य शेयर
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(shareText, 'fb');
                      window.open(channels.facebook, '_blank', 'noopener,noreferrer');
                    }}
                    className="rounded-lg bg-[#1877f2] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
                  >
                    पेज पर शेयर करें
                  </button>
                </>
              ),
            })}

            {renderChannelRow({
              keyName: 'instagram',
              iconBg: 'bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600',
              iconText: 'IG',
              title: 'इंस्टाग्राम (Instagram)',
              urlLabel: 'प्रोफाइल',
              actions: (
                <>
                  <button
                    type="button"
                    onClick={() => copyText(shareText, 'ig')}
                    className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
                  >
                    {copiedKey === 'ig' ? 'कॉपी हुआ ✓' : 'कैप्शन कॉपी'}
                  </button>
                  <a
                    href={channels.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-pink-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-pink-700"
                  >
                    ओपन करें
                  </a>
                </>
              ),
            })}

            {renderChannelRow({
              keyName: 'x',
              iconBg: 'bg-neutral-950',
              iconText: '𝕏',
              title: 'X / Twitter',
              urlLabel: 'अकाउंट',
              actions: (
                <>
                  <a
                    href={channels.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-neutral-300 p-1.5 text-neutral-600 hover:bg-neutral-50"
                    title="Open profile"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(articleUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-neutral-800"
                  >
                    ट्वीट करें
                  </a>
                </>
              ),
            })}

            {renderChannelRow({
              keyName: 'telegram',
              iconBg: 'bg-sky-500',
              iconText: 'TG',
              title: 'टेलीग्राम चैनल (Telegram)',
              urlLabel: 'चैनल',
              actions: (
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(article.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700"
                >
                  <Send className="h-3 w-3" /> चैनल पर शेयर करें
                </a>
              ),
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-5 py-3.5">
          <p className="text-[11px] text-neutral-500">
            यहाँ बदला गया लिंक सीधे उसी ग्रुप/पेज/कम्यूनिटी को खोलेगा।
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-800 hover:bg-neutral-100"
            >
              पूर्ण / बंद करें (Done)
            </button>
            <button
              type="button"
              onClick={handleBroadcastAll}
              className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold text-neutral-950 hover:bg-amber-300 shadow-xs"
            >
              ✨ सभी पर शेयर करें (Broadcast All)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
