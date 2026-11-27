import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { LockRecord } from './lockStore';

/** What the UI needs to know. The PIN hash stays out of Redux. */
export type LockConfig = Omit<LockRecord, 'pin' | 'failedAttempts' | 'userId'> & { hasPin: boolean };

interface SecurityState {
  config: LockConfig | null;
  locked: boolean;
  /** Hides content while the app is not in the foreground. */
  covered: boolean;
}
const initialState: SecurityState = { config: null, locked: false, covered: false };

const slice = createSlice({
  name: 'security',
  initialState,
  reducers: {
    configChanged(state, { payload }: PayloadAction<LockConfig | null>) {
      state.config = payload;
    },
    lockChanged(state, { payload }: PayloadAction<boolean>) {
      state.locked = payload;
    },
    coverChanged(state, { payload }: PayloadAction<boolean>) {
      state.covered = payload;
    },
    securityReset: () => initialState,
  },
});
export const { configChanged, lockChanged, coverChanged, securityReset } = slice.actions;
export const securityReducer = slice.reducer;
