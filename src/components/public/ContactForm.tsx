'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { Send } from 'lucide-react';

export function ContactForm({ defaultSubject = '' }: { defaultSubject?: string }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: defaultSubject,
    message: '',
    website: '', // honeypot
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({
          type: 'success',
          text:
            lang === 'hi'
              ? 'आपका संदेश सफलतापूर्वक भेज दिया गया है। हमारी टीम शीघ्र ही संपर्क करेगी।'
              : data.data.message,
        });
        setForm({ name: '', email: '', phone: '', subject: defaultSubject, message: '', website: '' });
      } else {
        setFeedback({
          type: 'error',
          text: data.error || (lang === 'hi' ? 'संदेश भेजने में त्रुटि हुई।' : 'Submission failed.'),
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: lang === 'hi' ? 'नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।' : 'Network error. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
          </label>
          <input
            type="text"
            required
            placeholder={lang === 'hi' ? 'अपना पूरा नाम लिखें' : 'Enter your full name'}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            {lang === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
          </label>
          <input
            type="email"
            required
            placeholder={lang === 'hi' ? 'अपना ईमेल दर्ज करें' : 'Enter your email'}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            {lang === 'hi' ? 'फ़ोन नंबर' : 'Phone Number'}
          </label>
          <input
            type="tel"
            placeholder={lang === 'hi' ? 'मोबाइल / फ़ोन नंबर' : 'Phone number'}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
            {lang === 'hi' ? 'विषय *' : 'Subject *'}
          </label>
          <input
            type="text"
            required
            placeholder={lang === 'hi' ? 'जैसे: विज्ञापन के लिए पूछताछ' : 'e.g. Advertising Inquiry'}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
          {lang === 'hi' ? 'संदेश *' : 'Message *'}
        </label>
        <textarea
          rows={5}
          required
          minLength={10}
          placeholder={lang === 'hi' ? 'अपना संदेश या विज्ञापन विवरण यहाँ लिखें...' : 'Write your message here...'}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
        />
      </div>

      {feedback && (
        <div
          className={`rounded p-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded bg-[#c8102e] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {loading
          ? lang === 'hi'
            ? 'भेजा जा रहा है...'
            : 'Sending...'
          : lang === 'hi'
          ? 'संदेश भेजें'
          : 'Send Message'}
      </button>
    </form>
  );
}
