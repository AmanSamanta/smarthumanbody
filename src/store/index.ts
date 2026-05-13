// ─────────────────────────────────────────────────────────────
//  Redux Store Configuration
// ─────────────────────────────────────────────────────────────

import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import healthReducer from './slices/healthSlice';
import themeReducer from './slices/themeSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    health: healthReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // SQLite result objects are non-serializable; we exclude them
      serializableCheck: {
        ignoredActions: ['user/loadProfile/fulfilled', 'health/fetchAll/fulfilled'],
      },
    }),
});

// TypeScript inference helpers
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
