"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeAllStations = exports.getAllChargers = exports.clearExistingChargers = exports.initializeChargers = exports.getChargerById = exports.configureStationInfo = exports.getStationInfo = void 0;
const databaseService_1 = require("./databaseService");
const getStationInfo = async () => {
    const stationInfo = await (0, databaseService_1.getStationInfoFromDb)();
    const chargersList = await (0, databaseService_1.getAllChargersFromDB)();
    const sessions = await (0, databaseService_1.getAllSessionsFromDB)();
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
exports.getStationInfo = getStationInfo;
const configureStationInfo = async (station, chargersList) => {
    try {
        // initialize chargers (await or run in background if slow)
        if (chargersList.length > 0) {
            let chargerMaxPowerSum = 0;
            chargersList.forEach((charger) => {
                chargerMaxPowerSum += charger.maxPower;
            });
            await (0, exports.initializeChargers)(chargersList);
            // update station via service (service handles DB)
            await (0, databaseService_1.configureStationInDb)({
                id: station.id,
                gridCapacity: station.gridCapacity,
                chargerMaxSum: chargerMaxPowerSum,
            });
        }
        await (0, databaseService_1.removeAllSessionsFromDB)();
        return Promise.resolve("Station configured");
    }
    catch (error) {
        return Promise.reject("Failed to configure station " + error);
    }
};
exports.configureStationInfo = configureStationInfo;
const getChargerById = async (chargerId) => {
    const chargers = await (0, exports.getAllChargers)();
    const charger = chargers.find((element) => element.id === chargerId);
    return charger;
};
exports.getChargerById = getChargerById;
const initializeChargers = async (chargers) => {
    try {
        await (0, exports.clearExistingChargers)();
        const result = await (0, databaseService_1.initChargersInDB)(chargers);
        return result;
    }
    catch (error) {
        console.error("Error initializing chargers:", error);
        throw error;
    }
};
exports.initializeChargers = initializeChargers;
const clearExistingChargers = async () => {
    try {
        await (0, databaseService_1.clearAllChargersInDB)();
    }
    catch (error) {
        console.error("Error clearing existing chargers:", error);
        throw error;
    }
};
exports.clearExistingChargers = clearExistingChargers;
const getAllChargers = async () => {
    const result = await (0, databaseService_1.getAllChargersFromDB)();
    return result;
};
exports.getAllChargers = getAllChargers;
const removeAllStations = async () => {
    try {
        const result = await (0, databaseService_1.removeAllStationsFromDB)();
        return result;
    }
    catch (error) {
        console.error("Error removing all stations:", error);
        throw error;
    }
};
exports.removeAllStations = removeAllStations;
