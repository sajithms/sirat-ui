import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { FraudCase } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface CasesQuery {
  status?: string;
  from?: string;
  to?: string;
  type?: string;
  bankId?: string;
  page?: number;
  limit?: number;
}

interface CasesResponse {
  data: FraudCase[];
  total: number;
  page: number;
  limit: number;
}

export const casesApi = createApi({
  reducerPath: 'casesApi',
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
  tagTypes: ['Cases'],
  endpoints: (builder) => ({
    getCases: builder.query<CasesResponse, CasesQuery>({
      query: (params) => ({
        url: '/cases',
        params,
      }),
      providesTags: ['Cases'],
    }),
    getCase: builder.query<FraudCase, string>({
      query: (id) => `/cases/${id}`,
      providesTags: ['Cases'],
    }),
    createCase: builder.mutation<FraudCase, Partial<FraudCase>>({
      query: (caseData) => ({
        url: '/cases',
        method: 'POST',
        body: caseData,
      }),
      invalidatesTags: ['Cases'],
    }),
    updateCase: builder.mutation<
      FraudCase,
      { id: string; data: Partial<FraudCase> }
    >({
      query: ({ id, data }) => ({
        url: `/cases/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Cases'],
    }),
    submitCase: builder.mutation<FraudCase, string>({
      query: (id) => ({
        url: `/cases/${id}/submit`,
        method: 'POST',
      }),
      invalidatesTags: ['Cases'],
    }),
    approveCase: builder.mutation<FraudCase, { id: string; notes: string }>({
      query: ({ id, notes }) => ({
        url: `/cases/${id}/approve`,
        method: 'POST',
        body: { notes },
      }),
      invalidatesTags: ['Cases'],
    }),
    rejectCase: builder.mutation<FraudCase, { id: string; notes: string }>({
      query: ({ id, notes }) => ({
        url: `/cases/${id}/reject`,
        method: 'POST',
        body: { notes },
      }),
      invalidatesTags: ['Cases'],
    }),
    requestInfo: builder.mutation<FraudCase, { id: string; notes: string }>({
      query: ({ id, notes }) => ({
        url: `/cases/${id}/request-info`,
        method: 'POST',
        body: { notes },
      }),
      invalidatesTags: ['Cases'],
    }),
    presignUpload: builder.mutation<
      { uploadUrl: string; fileUrl: string },
      { filename: string; contentType: string }
    >({
      query: (data) => ({
        url: '/uploads/presign',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useGetCasesQuery,
  useGetCaseQuery,
  useCreateCaseMutation,
  useUpdateCaseMutation,
  useSubmitCaseMutation,
  useApproveCaseMutation,
  useRejectCaseMutation,
  useRequestInfoMutation,
  usePresignUploadMutation,
} = casesApi;
