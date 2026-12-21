
import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl:
      import.meta.env.VITE_API_BASE_URL ??
      "https://cold-chain-platform-eta.vercel.app/api",
  }),

  tagTypes: [
    "Dashboard",
    "Shipments",
    "Trucks",
    "Emergencies",
    "RescuePlans",
    "AuditLogs",

    // Temperature Monitoring
    "TemperatureReadings",
    "TemperatureAlerts",
  ],

  endpoints: (builder) => ({
    getApiHealth: builder.query<unknown, void>({
      query: () => "/health",
    }),
  }),
});

export const {
  useGetApiHealthQuery,
} = baseApi;
