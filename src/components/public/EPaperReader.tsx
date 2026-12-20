'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Printer,
  Calendar,
  MapPin,
} from 'lucide-react';

export interface EPaperArticle {
  _id: string;
  title: string;
  subtitle?: string;
  slug: string;
  shortDescription: string;
  featuredImage?: string;
  publishedAt?: string;
  categoryName: string;
  categorySlug: string;
  authorName: string;
}

export interface EPaperPdfEdition {
  _id: string;
  title: string;
  edition: string;
  issueDate: string;
  pdfUrl: string;
  pageCount: number;
}

interface ExtractedPdfPage {
  pageNumber: number;
  title: string;
  paragraphs: string[];
}

const DIGITAL_TABS = [
  { label: 'Front Page', slug: 'all' },
  { label: 'National', slug: 'national' },
  { label: 'Politics', slug: 'politics' },
  { label: 'Business', slug: 'business' },
  { label: 'Technology', slug: 'technology' },
  { label: 'Sports', slug: 'sports' },
  { label: 'Opinions', slug: 'opinions' },
];

export function EPaperReader({
  articles,
  pdfEditions = [],
  todayLabel,
}: {
  articles: EPaperArticle[];
  pdfEditions?: EPaperPdfEdition[];
  todayLabel: string;
}) {
  const [viewMode, setViewMode] = useState<'digital' | 'print'>('print');
  const [activeTab, setActiveTab] = useState('all');
  const [pageIndex, setPageIndex] = useState(0);
  const [fullScreen, setFullScreen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    pdfEditions[0]?.issueDate || new Date().toISOString().slice(0, 10)
  );
  const [edition, setEdition] = useState(
    pdfEditions[0]?.edition || 'Lucknow Main Edition'
  );

  const activePdf =
    pdfEditions.find((p) => p.issueDate === selectedDate && p.edition === edition) ||
    pdfEditions.find((p) => p.issueDate === selectedDate) ||
    pdfEditions[0];

  const [pdfPages, setPdfPages] = useState<ExtractedPdfPage[]>([]);
  const [selectedPdfPage, setSelectedPdfPage] = useState(1);
  const [extracting, setExtracting] = useState(false);

  useEffect(() => {
    if (!activePdf) {
      setPdfPages([]);
      return;
    }
    setExtracting(true);
    fetch(`/api/epaper/extract/${activePdf._id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data?.pages)) {
          setPdfPages(d.data.pages);
          setSelectedPdfPage(1);
        } else {
          setPdfPages([]);
        }
      })
      .catch(() => setPdfPages([]))
      .finally(() => setExtracting(false));
  }, [activePdf?._id]);

  const digitalFiltered =
    activeTab === 'all'
      ? articles
      : articles.filter((a) => a.categorySlug === activeTab);

  // Split articles into pages of 4 for Print View (up to 4 pages)
  const totalPages = Math.max(1, Math.min(4, Math.ceil(articles.length / 3)));
  const pageTitles = [
    'Page 1 — Front Page',
    'Page 2 — National & Politics',
    'Page 3 — Business & Technology',
    'Page 4 — Sports & Editorial',
  ];
  const printSlice = articles.slice(pageIndex * 3, pageIndex * 3 + 4);
  const displayPrintArticles = printSlice.length > 0 ? printSlice : articles.slice(0, 4);

  return (
    <div className={fullScreen ? 'fixed inset-0 z-50 overflow-y-auto bg-neutral-100' : 'bg-white'}>
      {/* Top ePaper Control Header (matching Screenshot 1) */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl font-black text-neutral-950">ePaper</span>
            <span className="text-neutral-300">|</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/amar-vardan-logo.png"
              alt="Amar Vardan Magazine"
              className="h-7 w-auto object-contain"
            />
          </div>

          {/* 2-Section Pill Toggle: Print View | Digital View */}
          <div className="inline-flex rounded-full border border-neutral-300 bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('print')}
              className={`rounded-full px-5 py-1.5 text-xs font-bold transition-colors ${
                viewMode === 'print'
                  ? 'bg-[#c8102e] text-white shadow-xs'
                  : 'text-neutral-700 hover:text-neutral-950'
              }`}
            >
              Print View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('digital')}
              className={`rounded-full px-5 py-1.5 text-xs font-bold transition-colors ${
                viewMode === 'digital'
                  ? 'bg-[#c8102e] text-white shadow-xs'
                  : 'text-neutral-700 hover:text-neutral-950'
              }`}
            >
              Digital View
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-neutral-700">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="h-3.5 w-3.5 text-[#c8102e]" />
              {todayLabel}
            </span>
            {fullScreen && (
              <button
                type="button"
                onClick={() => setFullScreen(false)}
                className="rounded border border-neutral-300 px-2.5 py-1 font-bold hover:border-[#c8102e]"
              >
                Exit Full Screen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 1: DIGITAL VIEW (Displays Uploaded PDF Content Page-by-Page) */}
      {viewMode === 'digital' ? (
        <div className="mx-auto max-w-5xl px-4 py-6">
          {activePdf ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#c8102e]">
                    {activePdf.edition} &bull; {activePdf.issueDate}
                  </span>
                  <h1 className="font-serif text-2xl sm:text-3xl font-black text-neutral-950">
                    {activePdf.title}
                  </h1>
                </div>
                <a
                  href={`/api/epaper/file/${activePdf._id}?download=1`}
                  download
                  className="inline-flex items-center gap-1.5 rounded bg-[#c8102e] px-4 py-2 text-xs font-bold text-white hover:bg-[#9e0c24]"
                >
                  <Printer className="h-3.5 w-3.5" /> Download PDF
                </a>
              </div>

              {/* Page Selector Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {(pdfPages.length > 0
                  ? pdfPages.map((p) => p.pageNumber)
                  : Array.from({ length: activePdf.pageCount || 1 }, (_, i) => i + 1)
                ).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setSelectedPdfPage(num)}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      selectedPdfPage === num
                        ? 'bg-[#c8102e] text-white'
                        : 'border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                    }`}
                  >
                    Page {num}
                  </button>
                ))}
              </div>

              {/* Extracted Digital Content or Scanned PDF Fallback */}
              {extracting ? (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-500">
                  Loading Digital Edition content from PDF...
                </div>
              ) : (() => {
                const current = pdfPages.find((p) => p.pageNumber === selectedPdfPage);
                const hasText = current && current.paragraphs.some((p) => p.length > 15);
                if (hasText && current) {
                  return (
                    <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
                      <div className="border-b border-neutral-200 pb-3">
                        <span className="text-xs font-bold uppercase text-[#c8102e]">
                          Page {current.pageNumber} Digital Edition
                        </span>
                        <h2 className="mt-1 font-serif text-xl sm:text-2xl font-black text-neutral-950">
                          {current.title}
                        </h2>
                      </div>
                      <div className="space-y-4 font-serif text-base leading-relaxed text-neutral-800">
                        {current.paragraphs.map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))}
                      </div>
                    </div>
                  );
                }
                // Scanned/Image-only PDF: show crisp page view directly in Digital View
                return (
                  <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-xs">
                    <iframe
                      key={selectedPdfPage}
                      src={`/api/epaper/file/${activePdf._id}#page=${selectedPdfPage}`}
                      title={`${activePdf.title} - Page ${selectedPdfPage}`}
                      className="h-[78vh] w-full rounded border border-neutral-200"
                    />
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
              <p className="text-base font-bold text-neutral-800">
                इस संस्करण के लिए अभी कोई ई-पेपर PDF अपलोड नहीं की गई है।
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                No e-Paper PDF uploaded for this date/edition yet. Admin can upload a daily newspaper PDF from Admin &rarr; e-Paper / Newspaper.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* SECTION 2: PRINT VIEW (Screenshot 2) */
        <div className="bg-neutral-100 min-h-screen py-5 px-4">
          {/* Print View Toolbar */}
          <div className="mx-auto max-w-6xl rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/60 px-3 py-1.5 text-xs">
                <span className="font-bold text-neutral-700">Date:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent font-semibold text-neutral-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs">
                <MapPin className="h-3.5 w-3.5 text-[#c8102e]" />
                <select
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  className="bg-transparent font-semibold text-neutral-900 focus:outline-none"
                >
                  <option value="Lucknow Main Edition">Lucknow Main Edition</option>
                  <option value="Uttar Pradesh Edition">Uttar Pradesh Edition</option>
                  <option value="National Digital Print">National Digital Print</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={pageIndex <= 0}
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-700 hover:border-neutral-900 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="px-2 text-xs font-bold text-neutral-800">
                {pageIndex + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={pageIndex >= totalPages - 1}
                onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                className="inline-flex items-center gap-1 rounded bg-[#c8102e] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#9e0c24] disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setFullScreen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-neutral-800"
              >
                {fullScreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {fullScreen ? 'Exit Full Page' : 'Full Page'}
              </button>

              {activePdf ? (
                <a
                  href={`/api/epaper/file/${activePdf._id}?download=1`}
                  download
                  onClick={() => {
                    fetch('/api/epaper', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: activePdf._id, action: 'download' }),
                    }).catch(() => {});
                  }}
                  className="inline-flex items-center gap-1.5 rounded bg-amber-500 px-3 py-1.5 text-xs font-bold text-neutral-950 hover:bg-amber-400"
                >
                  <Printer className="h-3.5 w-3.5" /> Download PDF
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded bg-amber-500 px-3 py-1.5 text-xs font-bold text-neutral-950 hover:bg-amber-400"
                >
                  <Printer className="h-3.5 w-3.5" /> PDF / Print
                </button>
              )}
            </div>
          </div>

          {/* Broadsheet Newspaper Sheet Canvas or Uploaded PDF Viewer */}
          {activePdf ? (
            <div className="mx-auto mt-6 max-w-5xl rounded-xl border border-neutral-300 bg-white p-3 shadow-xl">
              <div className="mb-2 flex items-center justify-between px-2 text-xs font-bold text-neutral-700">
                <span>{activePdf.title} ({activePdf.edition})</span>
                <span>{activePdf.pageCount} Pages &bull; {activePdf.issueDate}</span>
              </div>
              <iframe
                src={`/api/epaper/file/${activePdf._id}`}
                title={activePdf.title}
                className="h-[80vh] w-full rounded border border-neutral-200"
              />
            </div>
          ) : (
            <div className="mx-auto mt-6 max-w-4xl rounded-xl border border-dashed border-neutral-300 bg-white p-12 text-center shadow-xs">
              <p className="text-base font-bold text-neutral-800">
                इस संस्करण के लिए अभी कोई ई-पेपर PDF अपलोड नहीं की गई है।
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                No e-Paper PDF uploaded for this date/edition yet. Admin can upload a daily newspaper PDF from Admin &rarr; e-Paper / Newspaper.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
