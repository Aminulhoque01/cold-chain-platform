
import Shipment from "./shipment.model";
import {
  ShipmentPriority,
} from "./shipment.interface";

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

  // Get All Shipments
  async getAllShipments() {
    return Shipment.find().sort({ createdAt: -1 });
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
