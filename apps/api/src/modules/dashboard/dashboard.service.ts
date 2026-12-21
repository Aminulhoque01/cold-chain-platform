
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";
import Emergency from "../emergencies/emergency.model";
import RescuePlan from "../rescue/rescue.model";
import TemperatureAlert from "../temperature/temperature-alert.model";

// Import actual backend enums
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";
import {
  EmergencyStatus,
  EmergencySeverity,
} from "../emergencies/emergency.interface";
import { TemperatureAlertStatus } from "../temperature/temperature-alert.interface";

// Change this path if your actual folder has a different name.
import AuditLog from "../audit-logs/audit-log.model";

class DashboardService {
  // =========================================
  // GET DASHBOARD SUMMARY
  // =========================================

  async getDashboardSummary() {
    const activeEmergencyFilter = {
      status: {
        $nin: [
          EmergencyStatus.RESOLVED,
          EmergencyStatus.CANCELLED,
        ],
      },
    };

    // =========================================
    // GLOBAL STATISTICS + RECENT RECORDS
    // =========================================

    const [
      // Shipment counts
      totalShipments,
      pendingShipments,
      bookedShipments,
      inTransitShipments,
      disruptedShipments,
      deliveredShipments,
      cancelledShipments,

      // Truck counts
      totalTrucks,
      availableTrucks,
      inTransitTrucks,
      maintenanceTrucks,
      disabledTrucks,

      // Emergency counts
      totalEmergencies,
      activeEmergencies,
      criticalEmergencies,
      actionRequiredEmergencies,
      reportedEmergencies,
      investigatingEmergencies,

      // Rescue plan statistics
      totalRescuePlans,
      rescuePlanStatusGroups,

      // Temperature alert counts
      totalTemperatureAlerts,
      openTemperatureAlerts,
      acknowledgedTemperatureAlerts,
      resolvedTemperatureAlerts,

      // Recent records
      recentShipments,
      recentEmergencies,
      recentRescuePlans,
      recentTemperatureAlerts,
      recentAuditLogs,
    ] = await Promise.all([
      // =====================================
      // SHIPMENTS
      // =====================================

      Shipment.countDocuments(),

      Shipment.countDocuments({
        status: ShipmentStatus.PENDING,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.BOOKED,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.IN_TRANSIT,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.DISRUPTED,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.DELIVERED,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.CANCELLED,
      }),

      // =====================================
      // TRUCKS
      // =====================================

      Truck.countDocuments(),

      Truck.countDocuments({
        status: TruckStatus.AVAILABLE,
        isActive: true,
      }),

      Truck.countDocuments({
        status: TruckStatus.IN_TRANSIT,
      }),

      Truck.countDocuments({
        status: TruckStatus.MAINTENANCE,
      }),

      Truck.countDocuments({
        status: TruckStatus.DISABLED,
      }),

      // =====================================
      // EMERGENCIES
      // =====================================

      Emergency.countDocuments(),

      Emergency.countDocuments(
        activeEmergencyFilter
      ),

      Emergency.countDocuments({
        ...activeEmergencyFilter,
        severity: EmergencySeverity.CRITICAL,
      }),

      Emergency.countDocuments({
        status: EmergencyStatus.ACTION_REQUIRED,
      }),

      Emergency.countDocuments({
        status: EmergencyStatus.REPORTED,
      }),

      Emergency.countDocuments({
        status: EmergencyStatus.INVESTIGATING,
      }),

      // =====================================
      // RESCUE PLANS
      // =====================================

      RescuePlan.countDocuments(),

      RescuePlan.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // =====================================
      // TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.countDocuments(),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.OPEN,
      }),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.ACKNOWLEDGED,
      }),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.RESOLVED,
      }),

      // =====================================
      // RECENT SHIPMENTS
      // =====================================

      Shipment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentNumber customerName cargoType palletCount allocatedPallets priority status originHubId destinationHubId createdAt"
        )
        .lean(),

      // =====================================
      // RECENT EMERGENCIES
      // =====================================

      Emergency.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentId reason severity status description reportedBy affectedTrucks createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .lean(),

      // =====================================
      // RECENT RESCUE PLANS
      // =====================================

      RescuePlan.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "emergencyId shipmentId status requiredPallets allocatedPallets unallocatedPallets assignments plannerVersion generatedAt approvedBy approvedAt executedAt createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "emergencyId",
          select: "reason severity status",
        })
        .lean(),

      // =====================================
      // RECENT TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.find()
        .sort({ triggeredAt: -1 })
        .limit(5)
        .select(
          "truckId shipmentId condition temperatureCelsius minAllowedCelsius maxAllowedCelsius deviationCelsius message status triggeredAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "truckId",
          select: "truckNumber",
        })
        .lean(),

      // =====================================
      // RECENT AUDIT ACTIVITIES
      // =====================================

      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "action resourceType resourceId actor description metadata createdAt"
        )
        .lean(),
    ]);

    // =========================================
    // RESCUE STATUS COUNTS
    // =========================================

    const rescuePlanStatusCounts: Record<string, number> = {};

    for (const group of rescuePlanStatusGroups) {
      rescuePlanStatusCounts[String(group._id)] =
        group.count;
    }

    const proposedRescuePlans =
      rescuePlanStatusCounts["PROPOSED"] ?? 0;

    const approvedRescuePlans =
      rescuePlanStatusCounts["APPROVED"] ?? 0;

    const executedRescuePlans =
      rescuePlanStatusCounts["EXECUTED"] ?? 0;

    const rejectedRescuePlans =
      rescuePlanStatusCounts["REJECTED"] ?? 0;

    const activeRescuePlans =
      proposedRescuePlans + approvedRescuePlans;

    // =========================================
    // RESPONSE
    // =========================================

    return {
      summary: {
        shipments: {
          total: totalShipments,
          pending: pendingShipments,
          booked: bookedShipments,
          inTransit: inTransitShipments,
          disrupted: disruptedShipments,
          delivered: deliveredShipments,
          cancelled: cancelledShipments,
        },

        trucks: {
          total: totalTrucks,
          available: availableTrucks,
          inTransit: inTransitTrucks,
          maintenance: maintenanceTrucks,
          disabled: disabledTrucks,
        },

        emergencies: {
          total: totalEmergencies,
          active: activeEmergencies,
          critical: criticalEmergencies,
          actionRequired: actionRequiredEmergencies,
          reported: reportedEmergencies,
          investigating: investigatingEmergencies,
        },

        rescuePlans: {
          total: totalRescuePlans,
          active: activeRescuePlans,
          proposed: proposedRescuePlans,
          approved: approvedRescuePlans,
          executed: executedRescuePlans,
          rejected: rejectedRescuePlans,
          byStatus: rescuePlanStatusCounts,
        },

        temperatureAlerts: {
          total: totalTemperatureAlerts,
          open: openTemperatureAlerts,
          acknowledged: acknowledgedTemperatureAlerts,
          resolved: resolvedTemperatureAlerts,
        },
      },

      recent: {
        shipments: recentShipments,
        emergencies: recentEmergencies,
        rescuePlans: recentRescuePlans,
        temperatureAlerts: recentTemperatureAlerts,
        activities: recentAuditLogs,
      },

      generatedAt: new Date(),
    };
  }
}

export default new DashboardService();
