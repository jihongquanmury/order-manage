// authSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type User = {
  email: string;
  userId: number;
  role: string;
  // 还可以加 username, role 等
};

type AuthState = {
  user: User | null;
};

const initialState: AuthState = {
  user: null, // null 表示未登录
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    logout(state) {
      state.user = null;
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;