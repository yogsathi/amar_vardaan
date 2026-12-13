'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { UI_TEXT, translateCategory } from '@/lib/i18n';

export function T({ k, fallback }: { k: keyof typeof UI_TEXT.en; fallback?: string }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  return <>{UI_TEXT[lang][k] || fallback || UI_TEXT.en[k]}</>;
}

export function CatName({ name, slug }: { name: string; slug: string }) {
  const lang = useSelector((state: RootState) => state.ui.lang);
  return <>{translateCategory(name, slug, lang)}</>;
}
