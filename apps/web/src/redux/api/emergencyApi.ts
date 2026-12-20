
import { baseApi } from "./baseApi";

import type {
  Emergency,
  EmergencyApiResponse,
  CreateEmergencyRequest,
  UpdateEmergencyRequest,
  ConfirmPhysicalTransferRequest,
  PhysicalTransferResult,
  TriageEmergency,
  TriageApiResponse,
  GetEmergenciesParams,
  EmergencyListResult,
  PaginatedEmergencyApiResponse,
} from "../types/emergency.types";

export const emergencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Emergencies with pagination, search and filters
    getEmergencies: builder.query<
      EmergencyListResult,
      GetEmergenciesParams | void
    >({
      query: (params) => ({
        url: "/emergencies",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedEmergencyApiResponse
      ): EmergencyListResult => ({
        emergencies: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.emergencies.map((emergency) => ({
                type: "Emergencies" as const,
                id: emergency._id,
              })),
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single emergency
    getEmergencyById: builder.query<Emergency, string>({
      query: (id) => ({
        url: `/emergencies/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Emergencies",
          id,
        },
      ],
    }),

    // GET: Prioritized emergency triage queue
    getTriageQueue: builder.query<TriageEmergency[], void>({
      query: () => ({
        url: "/emergencies/triage",
        method: "GET",
      }),

      transformResponse: (
        response: TriageApiResponse
      ) => response.data,

      providesTags: [
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
      ],
    }),

    // POST: Create emergency
    createEmergency: builder.mutation<
      Emergency,
      CreateEmergencyRequest
    >({
      query: (body) => ({
        url: "/emergencies",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: [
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
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Update emergency
    updateEmergency: builder.mutation<
      Emergency,
      {
        id: string;
        body: UpdateEmergencyRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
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

    // PATCH: Confirm physical cargo transfer
    confirmPhysicalTransfer: builder.mutation<
      PhysicalTransferResult,
      {
        id: string;
        body: ConfirmPhysicalTransferRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}/confirm-transfer`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<PhysicalTransferResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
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
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetEmergenciesQuery,
  useGetEmergencyByIdQuery,
  useGetTriageQueueQuery,
  useCreateEmergencyMutation,
  useUpdateEmergencyMutation,
  useConfirmPhysicalTransferMutation,
} = emergencyApi;
