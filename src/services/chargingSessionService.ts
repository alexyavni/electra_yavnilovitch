import { getChargerById, getStationInfo } from "./stationService";
import {
  createSessionInDB,
  getAllSessionsFromDB,
  removeAllSessionsFromDB,
  removeSessionFromDB,
  updateSessionInDB,
} from "./databaseService";

export interface ChargingSession {
  id: string; // unique identifier for the session
  chargerId: string; // unique identifier for the charger
  connectorId: string; // unique identifier for the connector
  vehicleMaxPower: number; // maximum power the vehicle can consume
  allocatedPower: number; // allocated power for the session (by the connector)
}

/**
 * Retrieves a charging session by its unique session ID.
 * @param sessionId - The unique identifier for the session.
 * @returns The ChargingSession object.
 */
export const getSessionById = async (
  sessionId: string,
): Promise<ChargingSession> => {
  const sessions = await getAllSessionsFromDB();
  const session = sessions.find((element) => element.id === sessionId);
  if (!session) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }
  return session;
};

/**
 * Retrieves a list of charging sessions by its charger ID.
 * @param chargerId - The unique identifier for the charger.
 * @returns The list of ChargingSession objects.
 */
export const getAllSessionByCharger = async (
  chargerId: string,
): Promise<ChargingSession[]> => {
  const sessions = await getAllSessionsFromDB();
  const sessionsForCharger = sessions.filter(
    (element) => element.chargerId === chargerId,
  );
  return sessionsForCharger;
};

/**
 * Creates a new charging session and reallocates power across chargers, to ensure optimal power distribution.
 *
 * @param newSession - The ChargingSession object to create.
 */
export const createSession = async (
  newSession: ChargingSession,
): Promise<void> => {
  await createSessionWithoutPower(newSession);
  return reallocatePowerAcrossChargers();
};

/**
 * Creates a new charging session without any power allocated. Adds the session to the database.
 *
 * @param cs - The ChargingSession object to create.
 * @returns The created ChargingSession object.
 */
export const createSessionWithoutPower = async (
  cs: ChargingSession,
): Promise<any> => {
  // Check if chargerId is valid
  const charger = await getChargerById(cs.chargerId);
  if (!charger) {
    throw new Error(`Charger with ID ${cs.chargerId} not found`);
  }

  // Check if adding a session would exceed the number of connectors
  const sessionsForCharger = await getAllSessionByCharger(cs.chargerId);
  if (sessionsForCharger.length >= charger.numConnectors) {
    throw new Error(
      `Cannot add session: Charger ${cs.chargerId} has only ${charger.numConnectors} connectors and all are in use.`,
    );
  }

  // create new charging session at max vehicle power
  let newSession: ChargingSession = {
    id: cs.id,
    chargerId: cs.chargerId,
    connectorId: cs.connectorId,
    vehicleMaxPower: cs.vehicleMaxPower,
    allocatedPower: 0,
  };
  return createSessionInDB(newSession);
};

/**
 * Reallocates power across all chargers based on their current sessions.
 * Approach:
 *    - Get a list of only the currently active chargers
 *    - For each active charger, calculate its multiplier (the charger's max power, relative to the total max power demand)
 *    - Calculate the total power to allocate to the charger, based on the multiplier
 *    - Reallocate power WITHIN each charger, using the new value
 *
 * @returns A promise that resolves when power has been reallocated.
 */
export const reallocatePowerAcrossChargers = async (): Promise<any> => {
  try {
    const allSessions = await getAllSessionsFromDB();
    const stationInfo = await getStationInfo();
    let activeChargerIds: string[] = [];
    let sumChargerMaxPower = stationInfo.chargerMaxSum;

    // get a list of the active chargers (currently involved in a charging session)
    allSessions.forEach(async (session) => {
      if (!activeChargerIds.includes(session.chargerId)) {
        activeChargerIds.push(session.chargerId);
      }
    });

    // Calculate the total power to allocate to each charger,
    // based on the charger's relative max power demand.
    // use the allocated power value to redistribute power WITHIN each charger.
    for (let i = 0; i < activeChargerIds.length; i++) {
      const chargerId = activeChargerIds[i];
      const charger = await getChargerById(chargerId);
      if (charger) {
        let chargerMultiplier = charger.maxPower / sumChargerMaxPower;
        let availablePower = Math.min(
          chargerMultiplier * stationInfo.gridCapacity,
          charger.maxPower,
        );
        await reallocatePowerWithinCharger(chargerId, availablePower);
      }
    }
    return Promise.resolve("Power reallocated across chargers");
  } catch (error) {
    console.error("Error reallocating power across chargers:", error);
    throw error;
  }
};

/**
 * Reallocates power within a specific charger based on the available power.
 *
 * @param chargerId - The ID of the charger to reallocate power for.
 * @param availablePower - The total available power to allocate within the charger.
 * @returns A promise that resolves when power has been reallocated.
 */
export const reallocatePowerWithinCharger = async (
  chargerId: string,
  availablePower: number,
): Promise<any> => {
  const charger = await getChargerById(chargerId);
  if (!charger) {
    throw new Error(`Charger with ID ${chargerId} not found`);
  }
  const sessionsForCurrentCharger = await getAllSessionByCharger(chargerId);

  try {
    // Calculate the maximum power demand at the charger, based on the maximum value from each charging vehicle
    let totalPowerDemandAtCharger = 0;
    sessionsForCurrentCharger.forEach((session) => {
      totalPowerDemandAtCharger += session.vehicleMaxPower;
    });

    // update each active session with the new power distribution
    sessionsForCurrentCharger.forEach((session) => {
      // Ensure the allocated power (per connector) does not exceed the vehicle's max power

      const newAllocatedPowerForConnector = Math.min(
        (session.vehicleMaxPower / totalPowerDemandAtCharger) * availablePower,
        session.vehicleMaxPower,
      );

      // round down to an integer
      const newAllocatedPowerForConnector_int = Math.floor(
        newAllocatedPowerForConnector,
      );

      // Update the session with the new allocated power has changed
      if (newAllocatedPowerForConnector_int !== session.allocatedPower) {
        updateSessionInDB({
          ...session,
          allocatedPower: newAllocatedPowerForConnector_int,
        });
      }
    });

    return Promise.resolve("Power reallocated within charger " + chargerId);
  } catch (error) {
    console.error("Error reallocating power within charger:", error);
    throw error;
  }
};

/**
 * Ends a charging session and reallocates power across chargers.
 *
 * @param sessionId - The ID of the session to end.
 * @returns A promise that resolves when the session has been ended.
 */
export const endSession = async (sessionId: string): Promise<void> => {
  // remove session from session list
  const sessionToRemove = await getSessionById(sessionId);
  if (!sessionToRemove) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }

  await removeSessionFromDB(sessionId);
  // redistribute power after removal
  return reallocatePowerAcrossChargers();
};

/**
 * Handles a change in power demand from a charging vehicle.
 * If a vehicle's max power capacity changes, the system should update
 * the session's allocated power accordingly.
 *
 * @param sessionId - The ID of the session to update.
 * @param newConsumedPower - The new consumed power value.
 * @param newMaxPower - The new vehicle maximum power value.
 * @returns A promise that resolves when the session has been updated.
 */
export const updatePowerForSession = async (
  sessionId: string,
  newConsumedPower: number,
  newMaxPower: number,
): Promise<any> => {
  let session = await getSessionById(sessionId);
  if (!session) {
    throw new Error(`Session with ID ${sessionId} not found`);
  }
  // Update the session object with new values
  session.allocatedPower = newConsumedPower;
  session.vehicleMaxPower = newMaxPower;
  await updateSessionInDB(session);
  // Redistribute power after session update
  return reallocatePowerAcrossChargers();
};

/**
 * Ends all active charging sessions.
 * @returns A promise that resolves when all sessions have been ended.
 */
export const endAllSessions = async (): Promise<any> => {
  const result = await removeAllSessionsFromDB();
  return result;
};
