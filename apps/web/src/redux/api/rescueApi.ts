
import { baseApi } from "./baseApi";

import type {
  RescuePlan,
  RescueApiResponse,
  GenerateRescuePlanRequest,
  ApproveRescuePlanRequest,
  RejectRescuePlanRequest,
  ExecuteRescuePlanRequest,
  RescueExecutionResult,
  GetRescuePlansParams,
  RescuePlanListResult,
  PaginatedRescueApiResponse,
} from "../types/rescue.types";

interface RescuePlansByEmergencyArg {
  emergencyId: string;
  params?: GetRescuePlansParams;
}

export const rescueApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All rescue plans with pagination and filters
    getRescuePlans: builder.query<
      RescuePlanListResult,
      GetRescuePlansParams | void
    >({
      query: (params) => ({
        url: "/rescue",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedRescueApiResponse
      ): RescuePlanListResult => ({
        rescuePlans: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.rescuePlans.map((plan) => ({
                type: "RescuePlans" as const,
                id: plan._id,
              })),
              {
                type: "RescuePlans" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "RescuePlans" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single rescue plan
    getRescuePlanById: builder.query<RescuePlan, string>({
      query: (id) => ({
        url: `/rescue/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "RescuePlans",
          id,
        },
      ],
    }),

    // GET: Rescue plans by emergency
    getRescuePlansByEmergency: builder.query<
      RescuePlanListResult,
      RescuePlansByEmergencyArg
    >({
      query: ({ emergencyId, params }) => ({
        url: `/rescue/emergency/${emergencyId}`,
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedRescueApiResponse
      ): RescuePlanListResult => ({
        rescuePlans: response.data,
        pagination: response.pagination,
      }),

      providesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: `EMERGENCY-${arg.emergencyId}`,
        },
      ],
    }),

    // POST: Generate rescue plan
    generateRescuePlan: builder.mutation<
      RescuePlan,
      GenerateRescuePlanRequest
    >({
      query: (body) => ({
        url: "/rescue/generate",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: [
        {
          type: "RescuePlans",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Approve rescue plan
    approveRescuePlan: builder.mutation<
      RescuePlan,
      {
        id: string;
        body: ApproveRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/approve`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Reject rescue plan
    rejectRescuePlan: builder.mutation<
      RescuePlan,
      {
        id: string;
        body: RejectRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/reject`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // POST: Execute approved rescue plan
    executeRescuePlan: builder.mutation<
      RescueExecutionResult,
      {
        id: string;
        body: ExecuteRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/execute`,
        method: "POST",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescueExecutionResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetRescuePlansQuery,
  useGetRescuePlanByIdQuery,
  useGetRescuePlansByEmergencyQuery,
  useGenerateRescuePlanMutation,
  useApproveRescuePlanMutation,
  useRejectRescuePlanMutation,
  useExecuteRescuePlanMutation,
} = rescueApi;
