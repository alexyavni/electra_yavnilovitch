"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePowerForChargingSession = exports.endAllChargingSessions = exports.endChargingSession = exports.getChargingSessionById = exports.createChargingSession = exports.getAllChargingSessions = void 0;
const chargingSessionService_1 = require("../services/chargingSessionService");
const databaseService_1 = require("../services/databaseService");
const getAllChargingSessions = async (req, res) => {
    const sessions = await (0, databaseService_1.getAllSessionsFromDB)();
    res.json(sessions);
};
exports.getAllChargingSessions = getAllChargingSessions;
const createChargingSession = async (req, res) => {
    try {
        let session = {
            id: req.body.id,
            allocatedPower: req.body.vehicleMaxPower,
            chargerId: req.body.chargerId,
            connectorId: req.body.connectorId,
            vehicleMaxPower: req.body.vehicleMaxPower,
        };
        await (0, chargingSessionService_1.createSession)(session);
        return res.status(201).json({ message: "Session created" });
    }
    catch (error) {
        console.error("Error creating session:", error);
        return res.status(500).json({ message: "Failed to create session" });
    }
};
exports.createChargingSession = createChargingSession;
const getChargingSessionById = (req, res) => {
    const id = req.params.id;
    const session = (0, chargingSessionService_1.getSessionById)(id);
    res.json(session);
};
exports.getChargingSessionById = getChargingSessionById;
const endChargingSession = async (req, res) => {
    const id = req.params.id;
    const result = await (0, chargingSessionService_1.endSession)(id);
    res.json(result);
};
exports.endChargingSession = endChargingSession;
const endAllChargingSessions = (req, res) => {
    (0, chargingSessionService_1.endAllSessions)();
};
exports.endAllChargingSessions = endAllChargingSessions;
const updatePowerForChargingSession = async (req, res) => {
    const id = req.params.id;
    const consumedPower = req.body.consumedPower;
    const newMaxPower = req.body.vehicleMaxPower;
    // assuming consumedPower is the power actually consumed by the vehicle,
    // assigning that value
    try {
        const result = await (0, chargingSessionService_1.updatePowerForSession)(id, consumedPower, newMaxPower);
        return res.json(result);
    }
    catch (error) {
        console.error("Error updating power for charging session:", error);
        return res
            .status(500)
            .json({ message: "Failed to update power for charging session" });
    }
};
exports.updatePowerForChargingSession = updatePowerForChargingSession;
