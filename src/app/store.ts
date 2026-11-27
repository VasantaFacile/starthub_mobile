import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth/authSlice';
import { securityReducer } from '@/features/security/securitySlice';
import { settingsReducer } from '@/features/settings/settingsSlice';

// Redux holds client state only (session, preferences). Server data lives in React Query.
export const store = configureStore({ reducer: { auth: authReducer, settings: settingsReducer, security: securityReducer } });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
