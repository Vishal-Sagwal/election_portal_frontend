import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

export const DEFAULT_THEME = {
  primary: '#1e3a8a',
  secondary: '#3b82f6',
  accent: '#f59e0b',
  text: '#ffffff',
  cardBg: '#ffffff',
  gradient: '',
};

export const fetchThemes = createAsyncThunk(
  'theme/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/candidates');
      const map = {};
      data.forEach((c) => {
        map[c._id] = { ...DEFAULT_THEME, ...(c.theme || {}) };
      });
      return map;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load themes');
    }
  }
);

export const updateCandidateTheme = createAsyncThunk(
  'theme/update',
  async ({ candidateId, theme }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/candidates/${candidateId}/theme`, theme);
      return {
        candidateId,
        theme: { ...DEFAULT_THEME, ...(data.theme || {}) },
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update theme');
    }
  }
);

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    byCandidate: {},
    loading: false,
    savingId: null,
    error: null,
  },
  reducers: {
    setLocalTheme: (state, action) => {
      const { candidateId, theme } = action.payload;
      state.byCandidate[candidateId] = {
        ...DEFAULT_THEME,
        ...(state.byCandidate[candidateId] || {}),
        ...theme,
      };
    },
    resetThemeError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchThemes.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchThemes.fulfilled, (s, a) => {
        s.loading = false;
        s.byCandidate = a.payload;
      })
      .addCase(fetchThemes.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(updateCandidateTheme.pending, (s, a) => {
        s.savingId = a.meta.arg.candidateId;
        s.error = null;
      })
      .addCase(updateCandidateTheme.fulfilled, (s, a) => {
        s.savingId = null;
        s.byCandidate[a.payload.candidateId] = a.payload.theme;
      })
      .addCase(updateCandidateTheme.rejected, (s, a) => {
        s.savingId = null;
        s.error = a.payload;
      });
  },
});

export const { setLocalTheme, resetThemeError } = themeSlice.actions;

export const selectThemeForCandidate = (candidateId) => (state) =>
  state.theme.byCandidate[candidateId] || DEFAULT_THEME;

export default themeSlice.reducer;