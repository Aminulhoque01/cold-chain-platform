 

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
} from "../types/shipment.types";
import { baseApi } from "./baseApi";

export const shipmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All shipments
    getShipments: builder.query<Shipment[], void>({
      query: () => "/shipments",

      transformResponse: (
        response: ApiResponse<Shipment[]>
      ) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((shipment) => ({
                type: "Shipments" as const,
                id: shipment._id,
              })),
              { type: "Shipments" as const, id: "LIST" },
            ]
          : [{ type: "Shipments" as const, id: "LIST" }],
    }),

    // GET: Single shipment
    getShipmentById: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        { type: "Shipments", id },
      ],
    }),

    // POST: Create shipment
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
        { type: "Shipments", id: "LIST" },
        "Dashboard",
      ],
    }),

    // GET: Compatible trucks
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

    // POST: Allocate shipment
    // Backend automatically distributes pallets across trucks.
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
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Cancel shipment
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
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Deliver shipment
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
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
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
