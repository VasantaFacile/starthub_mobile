import { createSlice, Dispatch, PayloadAction } from '@reduxjs/toolkit';
import { storage } from '@/core/storage/storage';

export interface Settings {
  hideAmounts: boolean;
  /** Hide the app in the recent-apps preview. */
  privacyScreen: boolean;
  pushNotifications: boolean;
}
const KEY = 'starthub.settings';
const initialState: Settings = { hideAmounts: true, privacyScreen: true, pushNotifications: true };

const slice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    settingsChanged: (state, { payload }: PayloadAction<Partial<Settings>>) => ({ ...state, ...payload }),
  },
});
export const settingsReducer = slice.reducer;
const { settingsChanged } = slice.actions;

export const updateSettings = (current: Settings, change: Partial<Settings>) => (dispatch: Dispatch) => {
  dispatch(settingsChanged(change));
  void storage.set(KEY, { ...current, ...change });
};

export async function loadSettings(dispatch: Dispatch) {
  const saved = { ...initialState, ...(await storage.get<Settings>(KEY)) };
  dispatch(settingsChanged(saved));
  return saved;
}
