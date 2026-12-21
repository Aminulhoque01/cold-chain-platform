
import { baseApi } from "./baseApi";

import type {
  AuditLog,
  AuditLogApiResponse,
  AuditLogListResult,
  GetAuditLogsParams,
  AuditAction,
} from "../types/auditLog.types";

// Response for action and resource endpoints
interface AuditLogArrayApiResponse {
  success: boolean;
  message: string;
  data: AuditLog[];
}

interface GetAuditLogsByResourceParams {
  resourceType: string;
  resourceId: string;
}

export const auditLogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: All Audit Logs with Pagination
    // GET /audit-logs?page=1&limit=10
    // =========================================

    getAuditLogs: builder.query<
      AuditLogListResult,
      GetAuditLogsParams | void
    >({
      query: (params) => ({
        url: "/audit-logs",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: AuditLogApiResponse
      ): AuditLogListResult => ({
        logs: response.data,
        pagination: response.pagination,
      }),
    }),

    // =========================================
    // GET: Audit Logs by Action
    // GET /audit-logs/action/:action
    // =========================================

    getAuditLogsByAction: builder.query<
      AuditLog[],
      AuditAction
    >({
      query: (action) => ({
        url: `/audit-logs/action/${encodeURIComponent(action)}`,
        method: "GET",
      }),

      transformResponse: (
        response: AuditLogArrayApiResponse
      ) => response.data,
    }),

    // =========================================
    // GET: Audit Logs by Resource
    // GET /audit-logs/resource/:resourceType/:resourceId
    // =========================================

    getAuditLogsByResource: builder.query<
      AuditLog[],
      GetAuditLogsByResourceParams
    >({
      query: ({ resourceType, resourceId }) => ({
        url: `/audit-logs/resource/${encodeURIComponent(
          resourceType
        )}/${encodeURIComponent(resourceId)}`,
        method: "GET",
      }),

      transformResponse: (
        response: AuditLogArrayApiResponse
      ) => response.data,
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAuditLogsQuery,
  useGetAuditLogsByActionQuery,
  useGetAuditLogsByResourceQuery,
} = auditLogApi;
