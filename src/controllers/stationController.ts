import { Request, Response } from "express";
import {
  Charger,
  configureStationInfo,
  getChargerById,
  getStationInfo,
  removeAllStations,
  Station,
} from "../services/stationService";

/**
 * Get the current station info.
 */
export const getStation = async (req: Request, res: Response) => {
  try {
    const stationInfo = await getStationInfo();
    res.status(200).json(stationInfo);
  } catch (error) {
    console.error("Error fetching station info:", error);
    res.status(500).json({ message: "Failed to fetch station info" });
  }
};

/**
 * Get a charger by its ID.
 */
export const getCharger = async (req: Request, res: Response) => {
  try {
    const chargerId = req.params.id as string;
    const charger = await getChargerById(chargerId);
    if (charger) {
      res.json(charger);
    } else {
      res.status(404).json({ message: "Charger not found" });
    }
  } catch (error) {
    console.error("Error fetching charger:", error);
    res.status(500).json({ message: "Failed to fetch charger" });
  }
};

/**
 * Configure the station and its chargers.
 */
export const configureStation = async (req: Request, res: Response) => {
  if (
    !req.body ||
    typeof req.body.id !== "string" ||
    typeof req.body.gridCapacity !== "number"
  ) {
    return res
      .status(400)
      .json({ message: "Invalid request body: id and gridCapacity required" });
  }

  const updatedStation: Station = {
    id: req.body.id,
    gridCapacity: req.body.gridCapacity,
    chargerMaxSum: 0, // Let the service handle chargerMaxSum
  };
  const chargers: Charger[] = Array.isArray(req.body.chargers)
    ? req.body.chargers
    : [];

  try {
    await removeAllStations();
    await configureStationInfo(updatedStation, chargers);
    res.status(200).json({ message: "Station configured successfully" });
  } catch (error) {
    console.error("Error configuring station:", error);
    res.status(500).json({ message: "Failed to configure station" });
  }
};

export const resetStation = async (req: Request, res: Response) => {
  try {
    await removeAllStations();
    res.status(200).json({ message: "Station reset successfully" });
  } catch (error) {
    console.error("Error resetting station:", error);
    res.status(500).json({ message: "Failed to reset station" });
  }
};
