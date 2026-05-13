// ─────────────────────────────────────────────────────────────
//  Redux Slice — User Profile
// ─────────────────────────────────────────────────────────────

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, UserState } from '../../types';
import { STORAGE_KEYS } from '../../constants';
import { saveUserProfile, loadUserProfile } from '../../database';

// ── Async Thunks ──────────────────────────────────────────────

/** Load user profile from SQLite on app startup */
export const loadProfile = createAsyncThunk<UserProfile | null, void>(
  'user/loadProfile',
  async () => {
    const profile = await loadUserProfile();
    return profile;
  },
);

/** Persist profile to SQLite + AsyncStorage backup */
export const saveProfile = createAsyncThunk<UserProfile, UserProfile>(
  'user/saveProfile',
  async (profile) => {
    const updated: UserProfile = { ...profile, updatedAt: new Date().toISOString() };
    await saveUserProfile(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updated));
    return updated;
  },
);

// ── Initial State ─────────────────────────────────────────────
const initialState: UserState = {
  profile: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// ── Slice ─────────────────────────────────────────────────────
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthenticated(state, action: PayloadAction<boolean>) {
      state.isAuthenticated = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    logout(state) {
      state.isAuthenticated = false;
      // Keep profile data locally even on logout
    },
  },
  extraReducers: (builder) => {
    // loadProfile
    builder
      .addCase(loadProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        if (action.payload) state.isAuthenticated = true;
      })
      .addCase(loadProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to load profile';
      });

    // saveProfile
    builder
      .addCase(saveProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(saveProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to save profile';
      });
  },
});

export const { setAuthenticated, clearError, logout } = userSlice.actions;
export default userSlice.reducer;
