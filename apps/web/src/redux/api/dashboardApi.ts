
import { baseApi } from "./baseApi";

import type {
  DashboardApiResponse,
  DashboardResult,
} from "../types/dashboard.types";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Global Dashboard Summary
    getDashboardSummary: builder.query<
      DashboardResult,
      void
    >({
      query: () => ({
        url: "/dashboard/summary",
        method: "GET",
      }),

      transformResponse: (
        response: DashboardApiResponse
      ): DashboardResult => response.data,

      providesTags: ["Dashboard"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetDashboardSummaryQuery,
} = dashboardApi;
