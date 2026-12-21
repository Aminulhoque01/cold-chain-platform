
import Shipment from "./shipment.model";
import { ShipmentPriority } from "./shipment.interface";

interface CreateShipmentInput {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  palletCount: number;

  requiredTemperatureRange: {
    minCelsius: number;
    maxCelsius: number;
  };

  originHubId: string;
  destinationHubId: string;

  priority?: ShipmentPriority;
}

export interface IGetShipmentsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
}

class ShipmentService {
  // Create Shipment
  async createShipment(payload: CreateShipmentInput) {
    const existingShipment = await Shipment.findOne({
      shipmentNumber: payload.shipmentNumber,
    });

    if (existingShipment) {
      throw new Error("Shipment number already exists");
    }

    const shipment = await Shipment.create({
      ...payload,
      allocatedPallets: 0,
      allocations: [],
    });

    return shipment;
  }

  // Get All Shipments with Pagination and Filters
  async getAllShipments(query: IGetShipmentsQuery = {}) {
    // Pagination
    const page = Math.max(1, Number(query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    // MongoDB filter
    const filter: Record<string, any> = {};

    // Search filter
    if (query.search?.trim()) {
      const escapedSearch = query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { shipmentNumber: searchRegex },
        { customerName: searchRegex },
        { cargoType: searchRegex },
        { originHubId: searchRegex },
        { destinationHubId: searchRegex },
      ];
    }

    // Status filter
    if (query.status) {
      filter.status = query.status;
    }

    // Priority filter
    if (query.priority) {
      filter.priority = query.priority;
    }

    // Fetch data and total count simultaneously
    const [shipments, total] = await Promise.all([
      Shipment.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Shipment.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      shipments,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // Get Shipment By ID
  async getShipmentById(id: string) {
    const shipment = await Shipment.findById(id);

    if (!shipment) {
      throw new Error("Shipment not found");
    }

    return shipment;
  }
}

export default new ShipmentService();
