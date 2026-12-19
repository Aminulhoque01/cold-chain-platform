
import Emergency from "./emergency.model";

import {
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

import { ShipmentPriority } from "../shipments/shipment.interface";

// Emergency severity score
const severityScore: Record<EmergencySeverity, number> = {
  [EmergencySeverity.CRITICAL]: 100,
  [EmergencySeverity.HIGH]: 75,
  [EmergencySeverity.MEDIUM]: 50,
  [EmergencySeverity.LOW]: 25,
};

// Shipment priority bonus
const shipmentPriorityScore: Record<ShipmentPriority, number> = {
  [ShipmentPriority.CRITICAL]: 40,
  [ShipmentPriority.HIGH]: 30,
  [ShipmentPriority.NORMAL]: 20,
  [ShipmentPriority.LOW]: 10,
};

class EmergencyTriageService {
  async getTriageQueue() {
    const emergencies = await Emergency.find({
      status: {
        $in: [
          EmergencyStatus.REPORTED,
          EmergencyStatus.INVESTIGATING,
          EmergencyStatus.ACTION_REQUIRED,
        ],
      },
    })
      .populate(
        "shipmentId",
        "shipmentNumber customerName priority status"
      )
      .lean();

    // Calculate triage score
    const scoredEmergencies = emergencies.map((emergency) => {
      const shipment = emergency.shipmentId as unknown as {
        _id: string;
        shipmentNumber: string;
        customerName: string;
        priority: ShipmentPriority;
        status: string;
      } | null;

      const emergencyScore =
        severityScore[emergency.severity];

      const priorityBonus = shipment
        ? shipmentPriorityScore[shipment.priority]
        : 0;

      const triageScore = emergencyScore + priorityBonus;

      return {
        ...emergency,
        triageScore,
      };
    });

    // Sort by highest score, then oldest emergency
    scoredEmergencies.sort((a, b) => {
      if (b.triageScore !== a.triageScore) {
        return b.triageScore - a.triageScore;
      }

      return (
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
      );
    });

    // Assign triage rank
    return scoredEmergencies.map((emergency, index) => ({
      ...emergency,
      triageRank: index + 1,
    }));
  }
}

export default new EmergencyTriageService();
