import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BTINEntry, BTINEntityType } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface BTINSearchRequest {
  entityType: BTINEntityType;
  queryHash: string;
}

export const btinApi = createApi({
  reducerPath: 'btinApi',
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
  tagTypes: ['BTINEntries'],
  endpoints: (builder) => ({
    searchBTIN: builder.mutation<BTINEntry[], BTINSearchRequest>({
      query: (data) => ({
        url: '/btin/search',
        method: 'POST',
        body: data,
      }),
    }),
    batchCheckBTIN: builder.mutation<
      { results: BTINEntry[] },
      { file: File }
    >({
      query: ({ file }) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: '/btin/batch',
          method: 'POST',
          body: formData,
        };
      },
    }),
    getBTINEntry: builder.query<BTINEntry, string>({
      query: (id) => `/btin/entries/${id}`,
      providesTags: ['BTINEntries'],
    }),
  }),
});

export const {
  useSearchBTINMutation,
  useBatchCheckBTINMutation,
  useGetBTINEntryQuery,
} = btinApi;
