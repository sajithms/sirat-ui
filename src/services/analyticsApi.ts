import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AnalyticsSummary } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface AnalyticsQuery {
  scope: 'CENTRALBANK' | 'BANK';
  bankId?: string;
  from?: string;
  to?: string;
}

export const analyticsApi = createApi({
  reducerPath: 'analyticsApi',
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
  tagTypes: ['Analytics'],
  endpoints: (builder) => ({
    getAnalyticsSummary: builder.query<AnalyticsSummary, AnalyticsQuery>({
      query: (params) => ({
        url: '/analytics/summary',
        params,
      }),
      providesTags: ['Analytics'],
    }),
  }),
});

export const { useGetAnalyticsSummaryQuery } = analyticsApi;
