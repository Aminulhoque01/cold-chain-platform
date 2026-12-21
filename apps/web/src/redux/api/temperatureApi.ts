
import { baseApi } from "./baseApi";

import type {
  TemperatureReading,
  TemperatureAlert,
  TemperatureApiResponse,
  CreateTemperatureReadingRequest,
  CreateTemperatureReadingResult,
  AcknowledgeTemperatureAlertRequest,
  ResolveTemperatureAlertRequest,
  GetTemperatureReadingsParams,
  GetTemperatureAlertsParams,
  TemperatureReadingListResult,
  TemperatureAlertListResult,
  PaginatedTemperatureApiResponse,
} from "../types/temperature.types";

export const temperatureApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: ALL TEMPERATURE READINGS
    // =========================================
    getTemperatureReadings: builder.query<
      TemperatureReadingListResult,
      GetTemperatureReadingsParams | void
    >({
      query: (params) => ({
        url: "/temperature/readings",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedTemperatureApiResponse<TemperatureReading>
      ): TemperatureReadingListResult => ({
        readings: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.readings.map((reading) => ({
                type: "TemperatureReadings" as const,
                id: reading._id,
              })),
              {
                type: "TemperatureReadings" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "TemperatureReadings" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: ALL TEMPERATURE ALERTS
    // =========================================
    getTemperatureAlerts: builder.query<
      TemperatureAlertListResult,
      GetTemperatureAlertsParams | void
    >({
      query: (params) => ({
        url: "/temperature/alerts",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedTemperatureApiResponse<TemperatureAlert>
      ): TemperatureAlertListResult => ({
        alerts: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.alerts.map((alert) => ({
                type: "TemperatureAlerts" as const,
                id: alert._id,
              })),
              {
                type: "TemperatureAlerts" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "TemperatureAlerts" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: SINGLE TEMPERATURE ALERT
    // =========================================
    getTemperatureAlertById: builder.query<
      TemperatureAlert,
      string
    >({
      query: (id) => ({
        url: `/temperature/alerts/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "TemperatureAlerts",
          id,
        },
      ],
    }),

    // =========================================
    // POST: CREATE TEMPERATURE READING
    // =========================================
    createTemperatureReading: builder.mutation<
      CreateTemperatureReadingResult,
      CreateTemperatureReadingRequest
    >({
      query: (body) => ({
        url: "/temperature/readings",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<CreateTemperatureReadingResult>
      ) => response.data,

      invalidatesTags: [
        {
          type: "TemperatureReadings",
          id: "LIST",
        },
        {
          type: "TemperatureAlerts",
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
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // =========================================
    // PATCH: ACKNOWLEDGE TEMPERATURE ALERT
    // =========================================
    acknowledgeTemperatureAlert: builder.mutation<
      TemperatureAlert,
      {
        id: string;
        body: AcknowledgeTemperatureAlertRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/temperature/alerts/${id}/acknowledge`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "TemperatureAlerts",
          id: arg.id,
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // =========================================
    // PATCH: RESOLVE TEMPERATURE ALERT
    // =========================================
    resolveTemperatureAlert: builder.mutation<
      TemperatureAlert,
      {
        id: string;
        body: ResolveTemperatureAlertRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/temperature/alerts/${id}/resolve`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "TemperatureAlerts",
          id: arg.id,
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

// =========================================
// EXPORT GENERATED HOOKS
// =========================================

export const {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
  useGetTemperatureAlertByIdQuery,
  useCreateTemperatureReadingMutation,
  useAcknowledgeTemperatureAlertMutation,
  useResolveTemperatureAlertMutation,
} = temperatureApi;
