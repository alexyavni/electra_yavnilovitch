"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sessionController_1 = require("../controllers/sessionController");
const router = (0, express_1.Router)();
/**
 * @route   GET /sessions
 * @desc    Returns a list of all charging sessions
 */
router.get("/sessions", sessionController_1.getAllChargingSessions);
/**
 * @route   POST /sessions
 * @desc    Create a new charging session with specific parameters in the request body:
 * @body    {
 *            "id": string,
 *            "chargerId": string,
 *            "connectorId": string,
 *            "vehicleMaxPower": number
 *          }
 */
router.post("/sessions", sessionController_1.createChargingSession);
/**
 * @route   GET /sessions/:id
 * @desc    Get a charging session by session ID
 * @params  id: string
 */
router.get("/sessions/:id", sessionController_1.getChargingSessionById);
/**
 * @route   DELETE /session/:id
 * @desc    End a charging session by sessionID
 * @params  id: string
 */
router.delete("/session/:id", sessionController_1.endChargingSession);
/**
 * @route   DELETE /sessions
 * @desc    End all charging sessions
 */
router.delete("/sessions", sessionController_1.endAllChargingSessions);
/**
 * @route   POST /sessions/:id/power-update
 * @desc    Update power for a charging session by session ID
 * @body    {
 *            "consumedPower": number,
 *            "vehicleMaxPower": number
 *          }
 */
router.post("/sessions/:id/power-update", sessionController_1.updatePowerForChargingSession);
exports.default = router;
