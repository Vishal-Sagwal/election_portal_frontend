import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import candidateReducer from './candidateSlice';
import themeReducer from './themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    candidates: candidateReducer,
    theme: themeReducer,
  },
});