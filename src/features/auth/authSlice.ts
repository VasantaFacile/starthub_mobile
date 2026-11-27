import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Tokens } from '@/core/api/client';
import type { User } from '@/core/types';

export interface Session extends Tokens {
  user: User;
}
interface AuthState {
  status: 'loading' | 'signedOut' | 'signedIn';
  session: Session | null;
}
const initialState: AuthState = { status: 'loading', session: null };

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(state, { payload }: PayloadAction<Session>) {
      state.status = 'signedIn';
      state.session = payload;
    },
    signedOut: () => ({ status: 'signedOut' as const, session: null }),
    tokensRefreshed(state, { payload }: PayloadAction<Tokens>) {
      if (state.session) Object.assign(state.session, payload);
    },
    userUpdated(state, { payload }: PayloadAction<User>) {
      if (state.session) state.session.user = payload;
    },
  },
});

export const { signedIn, signedOut, tokensRefreshed, userUpdated } = slice.actions;
export const authReducer = slice.reducer;
