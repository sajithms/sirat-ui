import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { TransactionScore } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const scoringApi = createApi({
  reducerPath: 'scoringApi',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      const token = state.auth.accessToken;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Scores'],
  endpoints: (builder) => ({
    getTransactionScore: builder.query<TransactionScore, string>({
      query: (id) => `/transactions/${id}/score`,
      providesTags: ['Scores'],
    }),
    getLiveScores: builder.query<TransactionScore[], void>({
      query: () => '/scores/live',
      providesTags: ['Scores'],
    }),
  }),
});

export const { useGetTransactionScoreQuery, useGetLiveScoresQuery } = scoringApi;
