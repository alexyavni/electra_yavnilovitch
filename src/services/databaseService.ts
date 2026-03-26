import { eq } from "drizzle-orm";
import { electricChargers, sessions, stations } from "../schema";
import { ChargingSession } from "./chargingSessionService";
import { Charger, Station } from "./stationService";
import { db } from "../database";

// Station

export const getStationInfoFromDb = async (): Promise<Station> => {
  try {
    const result = await db.select().from(stations).limit(1); // assuming only one entry
    if (result.length === 0) return Promise.reject("No station found");
    const row = result[0];
    return {
      id: row.id,
      gridCapacity: row.gridCapacity,
      chargerMaxSum: row.chargerMaxSum,
    } as Station;
  } catch (error) {
    console.error("Error fetching station info from DB:", error);
    throw error;
  }
};

export const configureStationInDb = async (station: Station): Promise<any> => {
  try {
    const result = await db
      .insert(stations)
      .values({
        id: station.id,
        gridCapacity: station.gridCapacity,
        chargerMaxSum: station.chargerMaxSum,
      })
      .onConflictDoUpdate({
        target: stations.id,
        set: {
          gridCapacity: station.gridCapacity,
          chargerMaxSum: station.chargerMaxSum,
        },
      });
    return result;
  } catch (error) {
    console.error("Error configuring station in DB:", error);
    throw error;
  }
};

export const removeAllStationsFromDB = async (): Promise<any> => {
  try {
    const result = await db.delete(stations);
    return result;
  } catch (error) {
    console.error("Error removing all stations from DB:", error);
    throw error;
  }
};

// Sessions

export const updateSessionInDB = async (
  session: ChargingSession,
): Promise<any> => {
  try {
    await db
      .update(sessions)
      .set({
        allocatedPower: session.allocatedPower,
        chargerId: session.chargerId,
        connectorId: session.connectorId,
        vehicleMaxPower: session.vehicleMaxPower,
      })
      .where(eq(sessions.id, session.id));
    return Promise.resolve("Success");
  } catch (error) {
    console.error("Error updating charging session in DB:", error);
    throw error;
  }
};

export const createSessionInDB = async (
  session: ChargingSession,
): Promise<any> => {
  try {
    await db.insert(sessions).values({
      id: session.id,
      allocatedPower: session.allocatedPower,
      chargerId: session.chargerId,
      connectorId: session.connectorId,
      vehicleMaxPower: session.vehicleMaxPower,
    });
    return Promise.resolve("Success");
  } catch (error) {
    console.error("Error configuring station in DB:", error);
    throw error;
  }
};

export const removeSessionFromDB = async (sessionId: string): Promise<any> => {
  try {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    return Promise.resolve("Success");
  } catch (error) {
    console.error("Error removing session from DB:", error);
    throw error;
  }
};

export const clearAllSessionsInDB = async (): Promise<any> => {
  await db.delete(sessions);
};

export const getAllSessionsFromDB = async (): Promise<ChargingSession[]> => {
  const result = await db.select().from(sessions);
  return result;
};

export const removeAllSessionsFromDB = async (): Promise<any> => {
  await db.delete(sessions);
};

// Chargers

export const createChargerInDB = async (charger: Charger): Promise<any> => {
  db.insert(electricChargers)
    .values({
      id: charger.id,
      maxPower: charger.maxPower,
      numConnectors: charger.numConnectors,
    })
    .then((result) => {
      return Promise.resolve("Success");
    })
    .catch((error) => {
      console.error("Error creating a new charger: " + error);
      return Promise.reject(error);
    });
};

export const initChargersInDB = async (
  chargersList: Charger[],
): Promise<any> => {
  try {
    const result = await db
      .insert(electricChargers)
      .values(chargersList)
      .onConflictDoUpdate({
        target: electricChargers.id,
        set: {
          maxPower: electricChargers.maxPower,
          numConnectors: electricChargers.numConnectors,
        },
      });
    return result;
  } catch (error) {
    console.error("Error initializing chargers in DB:", error);
    throw error;
  }
};

export const clearAllChargersInDB = async (): Promise<any> => {
  try {
    await db.delete(electricChargers);
  } catch (error) {
    console.error("Error removing all chargers from DB:", error);
    throw error;
  }
};

export const getAllChargersFromDB = async (): Promise<Charger[]> => {
  try {
    const result = await db.select().from(electricChargers);
    return result;
  } catch (error) {
    console.error("Error fetching all chargers from DB:", error);
    throw error;
  }
};
