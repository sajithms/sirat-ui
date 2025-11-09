import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { MasterValue, MasterCategory } from '@/types';
import type { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface MasterValuesQuery {
  category?: MasterCategory;
  active?: boolean;
}

export const masterDataApi = createApi({
  reducerPath: 'masterDataApi',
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
  tagTypes: ['MasterValues'],
  endpoints: (builder) => ({
    getMasterValues: builder.query<MasterValue[], MasterValuesQuery | void>({
      query: (params) => ({
        url: '/masters',
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((item) => ({ type: 'MasterValues' as const, id: item.id })),
              { type: 'MasterValues' as const, id: 'LIST' },
            ]
          : [{ type: 'MasterValues' as const, id: 'LIST' }],
    }),
    createMasterValue: builder.mutation<MasterValue, Partial<MasterValue>>({
      query: (body) => ({
        url: '/masters',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'MasterValues', id: 'LIST' }],
    }),
    updateMasterValue: builder.mutation<
      MasterValue,
      { id: string; data: Partial<MasterValue> }
    >({
      query: ({ id, data }) => ({
        url: `/masters/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'MasterValues', id }],
    }),
    deleteMasterValue: builder.mutation<MasterValue, string>({
      query: (id) => ({
        url: `/masters/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'MasterValues', id },
        { type: 'MasterValues', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetMasterValuesQuery,
  useCreateMasterValueMutation,
  useUpdateMasterValueMutation,
  useDeleteMasterValueMutation,
} = masterDataApi;
