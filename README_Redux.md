通过 Redux  管理全局状态（如用户登录态）。

用 Redux 管理“登录态”可以分 4 步：建 slice → 配 store → 顶层挂 Provider → 组件里读写。下面用 Redux Toolkit 给你一个最小可用的例子，直接按文件拆就行。
1. 安装依赖（在终端执行）
npm install @reduxjs/toolkit react-redux
2. 创建 store 和 authSlice
// store.ts
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type User = {
  email: string;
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


3. 在根组件挂上 Provider
// main.tsx 或 index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Provider } from 'react-redux';
import { store } from './store';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
4. 登录成功时写入 Redux，全局读取登录态
在登录页：请求成功后 dispatch 登录信息
// Login.tsx 中
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../authSlice';
import type { AppDispatch } from '../store';

// 组件里
const dispatch = useDispatch<AppDispatch>();

// axios 登录成功后：
if (response.data) {
  dispatch(loginSuccess({ email })); // 这里可以放更多用户信息
  navigate('/menu');
}


在其他组件（比如 Menu.tsx）里读取登录态
// Menu.tsx
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const user = useSelector((state: RootState) => state.auth.user);

// user 为 null → 未登录；否则就是当前用户


退出登录
import { useDispatch } from 'react-redux';
import { logout } from '../authSlice';

const dispatch = useDispatch();

<button onClick={() => dispatch(logout())}>Logout</button>;

这样：
登录页只管调用接口并 dispatch(loginSuccess)；
任何页面都能通过 useSelector(state => state.auth.user) 拿到全局统一的登录态。