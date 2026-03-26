import { ChargingSession } from "./chargingSessionService";
import {
  clearAllChargersInDB,
  configureStationInDb,
  getAllChargersFromDB,
  getAllSessionsFromDB,
  getStationInfoFromDb,
  initChargersInDB,
  removeAllSessionsFromDB,
  removeAllStationsFromDB,
} from "./databaseService";

export interface Station {
  id: string;
  gridCapacity: number; // in kW
  chargerMaxSum: number;
}

export interface Charger {
  id: string;
  maxPower: number; // maximum power the charger can give
  numConnectors: number; // Total number of connectors on the charger
}

export interface StationInfo {
  id: string;
  gridCapacity: number;
  chargers: Charger[];
  sessions: ChargingSession[];
  chargerMaxSum: number;
}

export const getStationInfo = async (): Promise<StationInfo> => {
  const stationInfo = await getStationInfoFromDb();
  const chargersList = await getAllChargersFromDB();
  const sessions = await getAllSessionsFromDB();
  if (!stationInfo) {
    throw new Error("Station not found");
  }
  return {
    id: stationInfo.id,
    chargerMaxSum: stationInfo.chargerMaxSum,
    gridCapacity: stationInfo.gridCapacity,
    chargers: chargersList,
    sessions,
  };
};

export const configureStationInfo = async (
  station: Station,
  chargersList: Charger[],
): Promise<any> => {
  try {
    // initialize chargers (await or run in background if slow)
    if (chargersList.length > 0) {
      let chargerMaxPowerSum = 0;
      chargersList.forEach((charger) => {
        chargerMaxPowerSum += charger.maxPower;
      });

      await initializeChargers(chargersList);

      // update station via service (service handles DB)
      await configureStationInDb({
        id: station.id,
        gridCapacity: station.gridCapacity,
        chargerMaxSum: chargerMaxPowerSum,
      });
    }
    await removeAllSessionsFromDB();
    return Promise.resolve("Station configured");
  } catch (error) {
    return Promise.reject("Failed to configure station " + error);
  }
};

export const getChargerById = async (
  chargerId: string,
): Promise<Charger | undefined> => {
  const chargers = await getAllChargers();
  const charger = chargers.find((element) => element.id === chargerId);
  return charger;
};

export const initializeChargers = async (chargers: Charger[]): Promise<any> => {
  try {
    await clearExistingChargers();
    const result = await initChargersInDB(chargers);
    return result;
  } catch (error) {
    console.error("Error initializing chargers:", error);
    throw error;
  }
};

export const clearExistingChargers = async (): Promise<any> => {
  try {
    await clearAllChargersInDB();
  } catch (error) {
    console.error("Error clearing existing chargers:", error);
    throw error;
  }
};

export const getAllChargers = async (): Promise<Charger[]> => {
  const result = await getAllChargersFromDB();
  return result;
};

export const removeAllStations = async (): Promise<any> => {
  try {
    const result = await removeAllStationsFromDB();
    return result;
  } catch (error) {
    console.error("Error removing all stations:", error);
    throw error;
  }
};
