import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Bank, BankUser, AccessProfile } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const banksApi = createApi({
  reducerPath: 'banksApi',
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
  tagTypes: ['Banks', 'BankUsers', 'AccessProfiles'],
  endpoints: (builder) => ({
    getBanks: builder.query<Bank[], void>({
      query: () => '/banks',
      providesTags: ['Banks'],
    }),
    createBank: builder.mutation<Bank, Partial<Bank>>({
      query: (bank) => ({
        url: '/banks',
        method: 'POST',
        body: bank,
      }),
      invalidatesTags: ['Banks'],
    }),
    updateBank: builder.mutation<Bank, { id: string; data: Partial<Bank> }>({
      query: ({ id, data }) => ({
        url: `/banks/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Banks'],
    }),
    deleteBank: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/banks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Banks'],
    }),
    getBankUsers: builder.query<BankUser[], string>({
      query: (bankId) => `/banks/${bankId}/users`,
      providesTags: ['BankUsers'],
    }),
    createBankUser: builder.mutation<BankUser, Partial<BankUser>>({
      query: (user) => ({
        url: `/banks/${user.bankId}/users`,
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['BankUsers'],
    }),
    updateBankUser: builder.mutation<
      BankUser,
      { id: string; data: Partial<BankUser> }
    >({
      query: ({ id, data }) => ({
        url: `/banks/${data.bankId}/users/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['BankUsers'],
    }),
    getAccessProfiles: builder.query<AccessProfile[], void>({
      query: () => '/access-profiles',
      providesTags: ['AccessProfiles'],
    }),
    createAccessProfile: builder.mutation<AccessProfile, Partial<AccessProfile>>({
      query: (profile) => ({
        url: '/access-profiles',
        method: 'POST',
        body: profile,
      }),
      invalidatesTags: ['AccessProfiles'],
    }),
  }),
});

export const {
  useGetBanksQuery,
  useCreateBankMutation,
  useUpdateBankMutation,
  useDeleteBankMutation,
  useGetBankUsersQuery,
  useCreateBankUserMutation,
  useUpdateBankUserMutation,
  useGetAccessProfilesQuery,
  useCreateAccessProfileMutation,
} = banksApi;
