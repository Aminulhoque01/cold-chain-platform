
import {
  Request,
  Response,
  NextFunction,
} from "express";

import TruckService from "./truck.service";

// Create Truck
const createTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.createTruck(
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Truck created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Trucks
const getAllTrucks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getAllTrucks({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      status: req.query.status as string | undefined,
      hubId: req.query.hubId as string | undefined,
      search: req.query.search as string | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Trucks retrieved successfully",
      data: result.trucks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// Get Truck By ID
const getTruckById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getTruckById(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Truck retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update Truck
const updateTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.updateTruck(
      req.params.id as string,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Truck updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Truck
const deleteTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.deleteTruck(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const TruckController = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckController;
