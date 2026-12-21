
export type AuditAction =
  | "SHIPMENT_CREATED"
  | "SHIPMENT_ALLOCATED"
  | "SHIPMENT_DISRUPTED"
  | "SHIPMENT_REASSIGNED"
  | "SHIPMENT_CANCELLED"
  | "SHIPMENT_DELIVERED"
  | "TRUCK_CREATED"
  | "TRUCK_UPDATED"
  | "TRUCK_CAPACITY_RESERVED"
  | "TRUCK_CAPACITY_RELEASED"
  | "DISPATCHER_OVERRIDE";

export interface AuditLog {
  _id: string;
  action: AuditAction;

  resourceType: string;
  resourceId: string;

  actor: string;
  description: string;

  metadata: Record<string, unknown>;

  createdAt: string;
  updatedAt: string;
}

export interface AuditLogPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetAuditLogsParams {
  page?: number;
  limit?: number;
  action?: AuditAction;
  resourceType?: string;
  actor?: string;
  startDate?: string;
  endDate?: string;
}

export interface AuditLogApiResponse {
  success: boolean;
  message: string;
  data: AuditLog[];
  pagination: AuditLogPagination;
}

export interface AuditLogListResult {
  logs: AuditLog[];
  pagination: AuditLogPagination;
}
