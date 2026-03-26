"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllChargersFromDB = exports.clearAllChargersInDB = exports.initChargersInDB = exports.createChargerInDB = exports.removeAllSessionsFromDB = exports.getAllSessionsFromDB = exports.clearAllSessionsInDB = exports.removeSessionFromDB = exports.createSessionInDB = exports.updateSessionInDB = exports.removeAllStationsFromDB = exports.configureStationInDb = exports.getStationInfoFromDb = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const schema_1 = require("../schema");
const database_1 = require("../database");
// Station
const getStationInfoFromDb = async () => {
    try {
        const result = await database_1.db.select().from(schema_1.stations).limit(1); // assuming only one entry
        if (result.length === 0)
            return Promise.reject("No station found");
        const row = result[0];
        return {
            id: row.id,
            gridCapacity: row.gridCapacity,
            chargerMaxSum: row.chargerMaxSum,
        };
    }
    catch (error) {
        console.error("Error fetching station info from DB:", error);
        throw error;
    }
};
exports.getStationInfoFromDb = getStationInfoFromDb;
const configureStationInDb = async (station) => {
    try {
        const result = await database_1.db
            .insert(schema_1.stations)
            .values({
            id: station.id,
            gridCapacity: station.gridCapacity,
            chargerMaxSum: station.chargerMaxSum,
        })
            .onConflictDoUpdate({
            target: schema_1.stations.id,
            set: {
                gridCapacity: station.gridCapacity,
                chargerMaxSum: station.chargerMaxSum,
            },
        });
        return result;
    }
    catch (error) {
        console.error("Error configuring station in DB:", error);
        throw error;
    }
};
exports.configureStationInDb = configureStationInDb;
const removeAllStationsFromDB = async () => {
    try {
        const result = await database_1.db.delete(schema_1.stations);
        return result;
    }
    catch (error) {
        console.error("Error removing all stations from DB:", error);
        throw error;
    }
};
exports.removeAllStationsFromDB = removeAllStationsFromDB;
// Sessions
const updateSessionInDB = async (session) => {
    try {
        await database_1.db
            .update(schema_1.sessions)
            .set({
            allocatedPower: session.allocatedPower,
            chargerId: session.chargerId,
            connectorId: session.connectorId,
            vehicleMaxPower: session.vehicleMaxPower,
        })
            .where((0, drizzle_orm_1.eq)(schema_1.sessions.id, session.id));
        return Promise.resolve("Success");
    }
    catch (error) {
        console.error("Error updating charging session in DB:", error);
        throw error;
    }
};
exports.updateSessionInDB = updateSessionInDB;
const createSessionInDB = async (session) => {
    try {
        await database_1.db.insert(schema_1.sessions).values({
            id: session.id,
            allocatedPower: session.allocatedPower,
            chargerId: session.chargerId,
            connectorId: session.connectorId,
            vehicleMaxPower: session.vehicleMaxPower,
        });
        return Promise.resolve("Success");
    }
    catch (error) {
        console.error("Error configuring station in DB:", error);
        throw error;
    }
};
exports.createSessionInDB = createSessionInDB;
const removeSessionFromDB = async (sessionId) => {
    try {
        await database_1.db.delete(schema_1.sessions).where((0, drizzle_orm_1.eq)(schema_1.sessions.id, sessionId));
        return Promise.resolve("Success");
    }
    catch (error) {
        console.error("Error removing session from DB:", error);
        throw error;
    }
};
exports.removeSessionFromDB = removeSessionFromDB;
const clearAllSessionsInDB = async () => {
    await database_1.db.delete(schema_1.sessions);
};
exports.clearAllSessionsInDB = clearAllSessionsInDB;
const getAllSessionsFromDB = async () => {
    const result = await database_1.db.select().from(schema_1.sessions);
    return result;
};
exports.getAllSessionsFromDB = getAllSessionsFromDB;
const removeAllSessionsFromDB = async () => {
    await database_1.db.delete(schema_1.sessions);
};
exports.removeAllSessionsFromDB = removeAllSessionsFromDB;
// Chargers
const createChargerInDB = async (charger) => {
    database_1.db.insert(schema_1.electricChargers)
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
exports.createChargerInDB = createChargerInDB;
const initChargersInDB = async (chargersList) => {
    try {
        const result = await database_1.db
            .insert(schema_1.electricChargers)
            .values(chargersList)
            .onConflictDoUpdate({
            target: schema_1.electricChargers.id,
            set: {
                maxPower: schema_1.electricChargers.maxPower,
                numConnectors: schema_1.electricChargers.numConnectors,
            },
        });
        return result;
    }
    catch (error) {
        console.error("Error initializing chargers in DB:", error);
        throw error;
    }
};
exports.initChargersInDB = initChargersInDB;
const clearAllChargersInDB = async () => {
    try {
        await database_1.db.delete(schema_1.electricChargers);
    }
    catch (error) {
        console.error("Error removing all chargers from DB:", error);
        throw error;
    }
};
exports.clearAllChargersInDB = clearAllChargersInDB;
const getAllChargersFromDB = async () => {
    try {
        const result = await database_1.db.select().from(schema_1.electricChargers);
        return result;
    }
    catch (error) {
        console.error("Error fetching all chargers from DB:", error);
        throw error;
    }
};
exports.getAllChargersFromDB = getAllChargersFromDB;
