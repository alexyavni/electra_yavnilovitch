"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const stationController_1 = require("../controllers/stationController");
const router = (0, express_1.Router)();
/**
 * GET /station
 * @desc    Get the current status of the charging station
 * @returns {object} A status object containing:
 *                   - grid capacity
 *                   - A list of chargers
 *                   - A list of active charging sessions
 */
router.get("/station", stationController_1.getStation);
/**
 * PUT /station
 * @desc    Update the configuration of the charging station
 *
 *          This endpoint is called to configure the charging station.
 *          It should not be invoked during an active charging session, because
 *          it will reset the station.
 *
 *          Note: For this implementation, making the assumption there is only ONE charging station.
 *          Hence the "PUT" request (instead of a "POST")
 *
 * @body    {
 *            "id" : "stationID",
 *            "gridCapacity": 400,
 *            "chargers": [
 *                {"id": "charger1", "maxPower": 200, "numConnectors": 2},
 *                {"id": "charger2", "maxPower": 200, "numConnectors": 2}
 *            ]
 *        }
 * @returns {object} The updated configuration of the station
 */
router.put("/station", (req, res) => {
    (0, stationController_1.configureStation)(req, res);
});
/**
 * DELETE /station
 * @desc    Reset the charging station (remove all entries)
 * @returns {object} A message indicating the result of the operation
 */
router.delete("/station", stationController_1.resetStation);
exports.default = router;
