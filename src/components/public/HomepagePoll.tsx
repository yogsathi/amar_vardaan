'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { BarChart2 } from 'lucide-react';

interface PollOption {
  label: string;
  votes: number;
}

export function HomepagePoll({
  question,
  initialOptions,
}: {
  question: string;
  initialOptions: PollOption[];
}) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const hi = lang === 'hi';
  const [options, setOptions] = useState<PollOption[]>(initialOptions);
  const [votedIndex, setVotedIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const totalVotes = Math.max(
    1,
    options.reduce((sum, o) => sum + (o.votes || 0), 0)
  );

  const handleVote = async (idx: number) => {
    if (votedIndex !== null || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionIndex: idx }),
      });
      const data = await res.json();
      if (data.success && data.data.poll?.options) {
        setOptions(data.data.poll.options);
      }
      setVotedIndex(idx);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex items-center gap-1 rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
          <BarChart2 className="h-3 w-3" />
          {hi ? 'जनमत सर्वेक्षण' : 'Poll'}
        </span>
        <span className="text-xs font-bold text-neutral-900">
          {hi ? 'अपनी राय दें >' : 'Vote & Share Your View >'}
        </span>
      </div>

      <p className="text-sm font-bold leading-snug text-neutral-950">{question}</p>

      <div className="mt-3 space-y-2">
        {options.map((opt, idx) => {
          const pct = Math.round(((opt.votes || 0) / totalVotes) * 100);
          const isSelected = votedIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              disabled={votedIndex !== null || submitting}
              onClick={() => handleVote(idx)}
              className={`relative w-full overflow-hidden rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-[#c8102e] bg-red-50/60 text-[#c8102e]'
                  : 'border-neutral-200 bg-neutral-50 hover:border-neutral-400 text-neutral-800'
              }`}
            >
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span
                    className={`h-3.5 w-3.5 rounded-full border ${
                      isSelected ? 'border-[#c8102e] bg-[#c8102e]' : 'border-neutral-400 bg-white'
                    }`}
                  />
                  {opt.label}
                </span>
                {votedIndex !== null && <span className="font-bold">{pct}%</span>}
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-neutral-500">
        {totalVotes.toLocaleString()} {hi ? 'मत दर्ज किए गए' : 'votes recorded'}
      </p>
    </div>
  );
}
