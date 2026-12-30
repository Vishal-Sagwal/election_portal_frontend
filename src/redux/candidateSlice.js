import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchCandidates = createAsyncThunk('candidates/fetchAll', async () => {
  const { data } = await api.get('/candidates');
  return data;
});

export const fetchParties = createAsyncThunk('candidates/fetchParties', async () => {
  const { data } = await api.get('/parties');
  return data;
});

export const fetchSettings = createAsyncThunk('candidates/fetchSettings', async () => {
  const { data } = await api.get('/admin/settings');
  return data;
});

const candidateSlice = createSlice({
  name: 'candidates',
  initialState: {
    list: [],
    parties: [],
    settings: { votingOpen: true, electionTitle: 'US Presidential Election' },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidates.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchCandidates.fulfilled, (s, a) => {
        s.loading = false;
        s.list = a.payload;
      })
      .addCase(fetchCandidates.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      })
      .addCase(fetchParties.fulfilled, (s, a) => {
        s.parties = a.payload;
      })
      .addCase(fetchSettings.fulfilled, (s, a) => {
        s.settings = a.payload;
      });
  },
});

export default candidateSlice.reducer;