import { Request, Response } from "express";
import {
  ChargingSession,
  createSession,
  endAllSessions,
  endSession,
  getSessionById,
  updatePowerForSession,
} from "../services/chargingSessionService";
import { getAllSessionsFromDB } from "../services/databaseService";

export const getAllChargingSessions = async (req: Request, res: Response) => {
  const sessions = await getAllSessionsFromDB();
  res.json(sessions);
};

export const createChargingSession = async (req: Request, res: Response) => {
  try {
    let session: ChargingSession = {
      id: req.body.id as string,
      allocatedPower: req.body.vehicleMaxPower as number,
      chargerId: req.body.chargerId as string,
      connectorId: req.body.connectorId as string,
      vehicleMaxPower: req.body.vehicleMaxPower as number,
    };

    await createSession(session);
    return res.status(201).json({ message: "Session created" });
  } catch (error) {
    console.error("Error creating session:", error);
    return res.status(500).json({ message: "Failed to create session" });
  }
};

export const getChargingSessionById = (req: Request, res: Response) => {
  const id = req.params.id as string;
  const session = getSessionById(id);
  res.json(session);
};

export const endChargingSession = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const result = await endSession(id);
  res.json(result);
};

export const endAllChargingSessions = (req: Request, res: Response) => {
  endAllSessions();
};

export const updatePowerForChargingSession = async (
  req: Request,
  res: Response,
) => {
  const id = req.params.id as string;
  const consumedPower = req.body.consumedPower as number;
  const newMaxPower = req.body.vehicleMaxPower as number;
  // assuming consumedPower is the power actually consumed by the vehicle,
  // assigning that value
  try {
    const result = await updatePowerForSession(id, consumedPower, newMaxPower);
    return res.json(result);
  } catch (error) {
    console.error("Error updating power for charging session:", error);
    return res
      .status(500)
      .json({ message: "Failed to update power for charging session" });
  }
};
