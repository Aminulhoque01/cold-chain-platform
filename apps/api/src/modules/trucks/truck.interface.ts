
export enum TruckStatus {
  AVAILABLE = "AVAILABLE",
  IN_TRANSIT = "IN_TRANSIT",
  MAINTENANCE = "MAINTENANCE",
  DISABLED = "DISABLED",
}

export interface ITemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface ITruck {
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity: number;

  temperatureRange: ITemperatureRange;

  currentTemperature: number;

  status: TruckStatus;

  currentLocation: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };

  routeHubIds: string[];

  isActive: boolean;
}
