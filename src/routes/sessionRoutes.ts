import { Router } from "express";
import {
  getAllChargingSessions,
  createChargingSession,
  getChargingSessionById,
  endChargingSession,
  endAllChargingSessions,
  updatePowerForChargingSession,
} from "../controllers/sessionController";

const router = Router();

/**
 * @route   GET /sessions
 * @desc    Returns a list of all charging sessions
 */
router.get("/sessions", getAllChargingSessions);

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
router.post("/sessions", createChargingSession);

/**
 * @route   GET /sessions/:id
 * @desc    Get a charging session by session ID
 * @params  id: string
 */
router.get("/sessions/:id", getChargingSessionById);

/**
 * @route   DELETE /session/:id
 * @desc    End a charging session by sessionID
 * @params  id: string
 */
router.delete("/session/:id", endChargingSession);

/**
 * @route   DELETE /sessions
 * @desc    End all charging sessions
 */
router.delete("/sessions", endAllChargingSessions);

/**
 * @route   POST /sessions/:id/power-update
 * @desc    Update power for a charging session by session ID
 * @body    {
 *            "consumedPower": number,
 *            "vehicleMaxPower": number
 *          }
 */
router.post("/sessions/:id/power-update", updatePowerForChargingSession);

export default router;
