import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Rule, RuleVersion } from '@/types';
import { RootState } from '@/app/store';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const rulesApi = createApi({
  reducerPath: 'rulesApi',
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
  tagTypes: ['Rules', 'RuleVersions'],
  endpoints: (builder) => ({
    getRules: builder.query<Rule[], { bankId?: string }>({
      query: ({ bankId }) => ({
        url: '/rules',
        params: { bankId },
      }),
      providesTags: ['Rules'],
    }),
    getRule: builder.query<Rule, string>({
      query: (id) => `/rules/${id}`,
      providesTags: ['Rules'],
    }),
    createRule: builder.mutation<Rule, Partial<Rule>>({
      query: (rule) => ({
        url: '/rules',
        method: 'POST',
        body: rule,
      }),
      invalidatesTags: ['Rules'],
    }),
    updateRule: builder.mutation<Rule, { id: string; data: Partial<Rule> }>({
      query: ({ id, data }) => ({
        url: `/rules/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Rules'],
    }),
    submitForReview: builder.mutation<Rule, string>({
      query: (id) => ({
        url: `/rules/${id}/submit-review`,
        method: 'POST',
      }),
      invalidatesTags: ['Rules'],
    }),
    activateRule: builder.mutation<Rule, string>({
      query: (id) => ({
        url: `/rules/${id}/activate`,
        method: 'POST',
      }),
      invalidatesTags: ['Rules'],
    }),
    getRuleVersions: builder.query<RuleVersion[], string>({
      query: (id) => `/rules/${id}/versions`,
      providesTags: ['RuleVersions'],
    }),
    simulateRule: builder.mutation<
      { matches: number; impact: string },
      { ruleId: string; conditions: any[] }
    >({
      query: (data) => ({
        url: '/rules/simulate',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useGetRulesQuery,
  useGetRuleQuery,
  useCreateRuleMutation,
  useUpdateRuleMutation,
  useSubmitForReviewMutation,
  useActivateRuleMutation,
  useGetRuleVersionsQuery,
  useSimulateRuleMutation,
} = rulesApi;
