"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetStation = exports.configureStation = exports.getCharger = exports.getStation = void 0;
const stationService_1 = require("../services/stationService");
/**
 * Get the current station info.
 */
const getStation = async (req, res) => {
    try {
        const stationInfo = await (0, stationService_1.getStationInfo)();
        res.status(200).json(stationInfo);
    }
    catch (error) {
        console.error("Error fetching station info:", error);
        res.status(500).json({ message: "Failed to fetch station info" });
    }
};
exports.getStation = getStation;
/**
 * Get a charger by its ID.
 */
const getCharger = async (req, res) => {
    try {
        const chargerId = req.params.id;
        const charger = await (0, stationService_1.getChargerById)(chargerId);
        if (charger) {
            res.json(charger);
        }
        else {
            res.status(404).json({ message: "Charger not found" });
        }
    }
    catch (error) {
        console.error("Error fetching charger:", error);
        res.status(500).json({ message: "Failed to fetch charger" });
    }
};
exports.getCharger = getCharger;
/**
 * Configure the station and its chargers.
 */
const configureStation = async (req, res) => {
    if (!req.body ||
        typeof req.body.id !== "string" ||
        typeof req.body.gridCapacity !== "number") {
        return res
            .status(400)
            .json({ message: "Invalid request body: id and gridCapacity required" });
    }
    const updatedStation = {
        id: req.body.id,
        gridCapacity: req.body.gridCapacity,
        chargerMaxSum: 0, // Let the service handle chargerMaxSum
    };
    const chargers = Array.isArray(req.body.chargers)
        ? req.body.chargers
        : [];
    try {
        await (0, stationService_1.removeAllStations)();
        await (0, stationService_1.configureStationInfo)(updatedStation, chargers);
        res.status(200).json({ message: "Station configured successfully" });
    }
    catch (error) {
        console.error("Error configuring station:", error);
        res.status(500).json({ message: "Failed to configure station" });
    }
};
exports.configureStation = configureStation;
const resetStation = async (req, res) => {
    try {
        await (0, stationService_1.removeAllStations)();
        res.status(200).json({ message: "Station reset successfully" });
    }
    catch (error) {
        console.error("Error resetting station:", error);
        res.status(500).json({ message: "Failed to reset station" });
    }
};
exports.resetStation = resetStation;
