// ─────────────────────────────────────────────────────────────
//  Redux Slice — App Theme
// ─────────────────────────────────────────────────────────────

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeState, Theme } from '../../types';
import { STORAGE_KEYS } from '../../constants';

const initialState: ThemeState = {
  mode: 'system',
  isDark: false,
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<Theme>) {
      state.mode = action.payload;
      // isDark is derived from the system ColorScheme hook in App.tsx
      // This is persisted to AsyncStorage as a side-effect outside Redux
    },
    setIsDark(state, action: PayloadAction<boolean>) {
      state.isDark = action.payload;
    },
    toggleTheme(state) {
      if (state.mode === 'dark') {
        state.mode = 'light';
        state.isDark = false;
      } else {
        state.mode = 'dark';
        state.isDark = true;
      }
      // Persist (fire-and-forget)
      AsyncStorage.setItem(STORAGE_KEYS.THEME, state.mode).catch(() => {});
    },
  },
});

export const { setTheme, setIsDark, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
