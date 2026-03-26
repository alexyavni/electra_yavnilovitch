"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endAllSessions = exports.updatePowerForSession = exports.endSession = exports.reallocatePowerWithinCharger = exports.reallocatePowerAcrossChargers = exports.createSessionWithoutPower = exports.createSession = exports.getAllSessionByCharger = exports.getSessionById = void 0;
const stationService_1 = require("./stationService");
const databaseService_1 = require("./databaseService");
/**
 * Retrieves a charging session by its unique session ID.
 * @param sessionId - The unique identifier for the session.
 * @returns The ChargingSession object.
 */
const getSessionById = async (sessionId) => {
    const sessions = await (0, databaseService_1.getAllSessionsFromDB)();
    const session = sessions.find((element) => element.id === sessionId);
    if (!session) {
        throw new Error(`Session with ID ${sessionId} not found`);
    }
    return session;
};
exports.getSessionById = getSessionById;
/**
 * Retrieves a list of charging sessions by its charger ID.
 * @param chargerId - The unique identifier for the charger.
 * @returns The list of ChargingSession objects.
 */
const getAllSessionByCharger = async (chargerId) => {
    const sessions = await (0, databaseService_1.getAllSessionsFromDB)();
    const sessionsForCharger = sessions.filter((element) => element.chargerId === chargerId);
    return sessionsForCharger;
};
exports.getAllSessionByCharger = getAllSessionByCharger;
/**
 * Creates a new charging session and reallocates power across chargers, to ensure optimal power distribution.
 *
 * @param newSession - The ChargingSession object to create.
 */
const createSession = async (newSession) => {
    await (0, exports.createSessionWithoutPower)(newSession);
    return (0, exports.reallocatePowerAcrossChargers)();
};
exports.createSession = createSession;
/**
 * Creates a new charging session without any power allocated. Adds the session to the database.
 *
 * @param cs - The ChargingSession object to create.
 * @returns The created ChargingSession object.
 */
const createSessionWithoutPower = async (cs) => {
    // Check if chargerId is valid
    const charger = await (0, stationService_1.getChargerById)(cs.chargerId);
    if (!charger) {
        throw new Error(`Charger with ID ${cs.chargerId} not found`);
    }
    // Check if adding a session would exceed the number of connectors
    const sessionsForCharger = await (0, exports.getAllSessionByCharger)(cs.chargerId);
    if (sessionsForCharger.length >= charger.numConnectors) {
        throw new Error(`Cannot add session: Charger ${cs.chargerId} has only ${charger.numConnectors} connectors and all are in use.`);
    }
    // create new charging session at max vehicle power
    let newSession = {
        id: cs.id,
        chargerId: cs.chargerId,
        connectorId: cs.connectorId,
        vehicleMaxPower: cs.vehicleMaxPower,
        allocatedPower: 0,
    };
    return (0, databaseService_1.createSessionInDB)(newSession);
};
exports.createSessionWithoutPower = createSessionWithoutPower;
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
const reallocatePowerAcrossChargers = async () => {
    try {
        const allSessions = await (0, databaseService_1.getAllSessionsFromDB)();
        const stationInfo = await (0, stationService_1.getStationInfo)();
        let activeChargerIds = [];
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
            const charger = await (0, stationService_1.getChargerById)(chargerId);
            if (charger) {
                let chargerMultiplier = charger.maxPower / sumChargerMaxPower;
                let availablePower = Math.min(chargerMultiplier * stationInfo.gridCapacity, charger.maxPower);
                await (0, exports.reallocatePowerWithinCharger)(chargerId, availablePower);
            }
        }
        return Promise.resolve("Power reallocated across chargers");
    }
    catch (error) {
        console.error("Error reallocating power across chargers:", error);
        throw error;
    }
};
exports.reallocatePowerAcrossChargers = reallocatePowerAcrossChargers;
/**
 * Reallocates power within a specific charger based on the available power.
 *
 * @param chargerId - The ID of the charger to reallocate power for.
 * @param availablePower - The total available power to allocate within the charger.
 * @returns A promise that resolves when power has been reallocated.
 */
const reallocatePowerWithinCharger = async (chargerId, availablePower) => {
    const charger = await (0, stationService_1.getChargerById)(chargerId);
    if (!charger) {
        throw new Error(`Charger with ID ${chargerId} not found`);
    }
    const sessionsForCurrentCharger = await (0, exports.getAllSessionByCharger)(chargerId);
    try {
        // Calculate the maximum power demand at the charger, based on the maximum value from each charging vehicle
        let totalPowerDemandAtCharger = 0;
        sessionsForCurrentCharger.forEach((session) => {
            totalPowerDemandAtCharger += session.vehicleMaxPower;
        });
        // update each active session with the new power distribution
        sessionsForCurrentCharger.forEach((session) => {
            // Ensure the allocated power (per connector) does not exceed the vehicle's max power
            const newAllocatedPowerForConnector = Math.min((session.vehicleMaxPower / totalPowerDemandAtCharger) * availablePower, session.vehicleMaxPower);
            // round down to an integer
            const newAllocatedPowerForConnector_int = Math.floor(newAllocatedPowerForConnector);
            // Update the session with the new allocated power has changed
            if (newAllocatedPowerForConnector_int !== session.allocatedPower) {
                (0, databaseService_1.updateSessionInDB)({
                    ...session,
                    allocatedPower: newAllocatedPowerForConnector_int,
                });
            }
        });
        return Promise.resolve("Power reallocated within charger " + chargerId);
    }
    catch (error) {
        console.error("Error reallocating power within charger:", error);
        throw error;
    }
};
exports.reallocatePowerWithinCharger = reallocatePowerWithinCharger;
/**
 * Ends a charging session and reallocates power across chargers.
 *
 * @param sessionId - The ID of the session to end.
 * @returns A promise that resolves when the session has been ended.
 */
const endSession = async (sessionId) => {
    // remove session from session list
    const sessionToRemove = await (0, exports.getSessionById)(sessionId);
    if (!sessionToRemove) {
        throw new Error(`Session with ID ${sessionId} not found`);
    }
    await (0, databaseService_1.removeSessionFromDB)(sessionId);
    // redistribute power after removal
    return (0, exports.reallocatePowerAcrossChargers)();
};
exports.endSession = endSession;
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
const updatePowerForSession = async (sessionId, newConsumedPower, newMaxPower) => {
    let session = await (0, exports.getSessionById)(sessionId);
    if (!session) {
        throw new Error(`Session with ID ${sessionId} not found`);
    }
    // Update the session object with new values
    session.allocatedPower = newConsumedPower;
    session.vehicleMaxPower = newMaxPower;
    await (0, databaseService_1.updateSessionInDB)(session);
    // Redistribute power after session update
    return (0, exports.reallocatePowerAcrossChargers)();
};
exports.updatePowerForSession = updatePowerForSession;
/**
 * Ends all active charging sessions.
 * @returns A promise that resolves when all sessions have been ended.
 */
const endAllSessions = async () => {
    const result = await (0, databaseService_1.removeAllSessionsFromDB)();
    return result;
};
exports.endAllSessions = endAllSessions;
