import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AuditLog } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface AuditQuery {
  entityType?: string;
  entityId?: string;
  from?: string;
  to?: string;
}

export const auditApi = createApi({
  reducerPath: 'auditApi',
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
  tagTypes: ['AuditLogs'],
  endpoints: (builder) => ({
    getAuditLogs: builder.query<AuditLog[], AuditQuery>({
      query: (params) => ({
        url: '/audit/logs',
        params,
      }),
      providesTags: ['AuditLogs'],
    }),
  }),
});

export const { useGetAuditLogsQuery } = auditApi;
