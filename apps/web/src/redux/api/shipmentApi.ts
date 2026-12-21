import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
  GetShipmentsParams,
  ShipmentListResult,
  PaginatedShipmentApiResponse,
} from "../types/shipment.types";

export const shipmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: Shipments with Pagination and Filters
    // =========================================

    getShipments: builder.query<
      ShipmentListResult,
      GetShipmentsParams | void
    >({
      query: (params) => ({
        url: "/shipments",
        method: "GET",
        params: {
          page: 1,
          limit: 10,
          ...(params ?? {}),
        },
      }),

      transformResponse: (
        response: PaginatedShipmentApiResponse
      ): ShipmentListResult => ({
        shipments: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.shipments.map((shipment) => ({
                type: "Shipments" as const,
                id: shipment._id,
              })),
              {
                type: "Shipments" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Shipments" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: Single Shipment
    // =========================================

    getShipmentById: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Shipments",
          id,
        },
      ],
    }),

    // =========================================
    // POST: Create Shipment
    // =========================================

    createShipment: builder.mutation<
      Shipment,
      CreateShipmentRequest
    >({
      query: (body) => ({
        url: "/shipments",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Shipments",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // =========================================
    // GET: Compatible Trucks
    // =========================================

    getCompatibleTrucks: builder.query<
      CompatibleTruck[],
      string
    >({
      query: (shipmentId) =>
        `/shipments/${shipmentId}/compatible-trucks`,

      transformResponse: (
        response: ApiResponse<CompatibleTruck[]>
      ) => response.data,

      providesTags: ["Trucks"],
    }),

    // =========================================
    // POST: Allocate Shipment
    // =========================================

    allocateShipment: builder.mutation<
      Shipment,
      {
        shipmentId: string;
        idempotencyKey: string;
      }
    >({
      query: ({ shipmentId, idempotencyKey }) => ({
        url: `/shipments/${shipmentId}/allocate`,
        method: "POST",

        headers: {
          "Idempotency-Key": idempotencyKey,
        },
      }),

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Shipments",
          id: arg.shipmentId,
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
      ],
    }),

    // =========================================
    // PATCH: Cancel Shipment
    // =========================================

    cancelShipment: builder.mutation<
      ShipmentLifecycleResult,
      CancelShipmentRequest
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/shipments/${shipmentId}/cancel`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<ShipmentLifecycleResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Shipments",
          id: arg.shipmentId,
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
      ],
    }),

    // =========================================
    // PATCH: Deliver Shipment
    // =========================================

    deliverShipment: builder.mutation<
      ShipmentLifecycleResult,
      DeliverShipmentRequest
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/shipments/${shipmentId}/deliver`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<ShipmentLifecycleResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Shipments",
          id: arg.shipmentId,
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShipmentsQuery,
  useGetShipmentByIdQuery,
  useCreateShipmentMutation,
  useGetCompatibleTrucksQuery,
  useAllocateShipmentMutation,
  useCancelShipmentMutation,
  useDeliverShipmentMutation,
} = shipmentApi;
