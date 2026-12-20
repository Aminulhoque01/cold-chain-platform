
import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CreateTruckRequest,
  DeleteTruckResponse,
  GetTrucksParams,
  PaginatedTruckResponse,
  Truck,
  TruckListResult,
  UpdateTruckRequest,
} from "../types/truck.types";

export const truckApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Trucks with pagination, status, hub and search filters
    getTrucks: builder.query<
      TruckListResult,
      GetTrucksParams | void
    >({
      query: (params) => ({
        url: "/trucks",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: PaginatedTruckResponse
      ): TruckListResult => ({
        trucks: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.trucks.map((truck) => ({
                type: "Trucks" as const,
                id: truck._id,
              })),
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single truck
    getTruckById: builder.query<Truck, string>({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
      ],
    }),

    // POST: Create truck
    createTruck: builder.mutation<
      Truck,
      CreateTruckRequest
    >({
      query: (body) => ({
        url: "/trucks",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // PATCH: Update truck
    updateTruck: builder.mutation<
      Truck,
      {
        id: string;
        body: UpdateTruckRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/trucks/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Trucks",
          id: arg.id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // DELETE: Soft delete truck
    deleteTruck: builder.mutation<
      DeleteTruckResponse,
      string
    >({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetTrucksQuery,
  useGetTruckByIdQuery,
  useCreateTruckMutation,
  useUpdateTruckMutation,
  useDeleteTruckMutation,
} = truckApi;
