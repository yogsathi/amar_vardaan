import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UiState {
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  lang: 'en' | 'hi';
  toasts: ToastItem[];
}

const initialState: UiState = {
  mobileMenuOpen: false,
  searchOpen: false,
  lang: 'hi',
  toasts: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.mobileMenuOpen = action.payload;
    },
    setSearchOpen(state, action: PayloadAction<boolean>) {
      state.searchOpen = action.payload;
    },
    setLang(state, action: PayloadAction<'en' | 'hi'>) {
      state.lang = action.payload;
    },
    addToast(state, action: PayloadAction<Omit<ToastItem, 'id'>>) {
      state.toasts.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...action.payload,
      });
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { setMobileMenuOpen, setSearchOpen, setLang, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;
