import { Router } from "express";
import { executeCommands } from "../controllers/commandsController";

const router = Router();

/**
 * POST /execute
 * @desc Route for executing a sequence of API calls from a JSON file.
 *       After executing the API calls specified in the input file,
 *       the server will write an output file containing the final
 *       state of the station (in the database)
 * @body {string} path - The file path to the JSON input file containing the API calls
 *
 * Example curl call:
 * curl -X POST "http://localhost:3000/api/execute" -H "Content-Type: application/json" -d '{"path": "src/samples/scenario2.json"}'
 *
 * See src/samples for examples of input files
 * File structure:
 * [
 *   {
 *     "method": "POST",
 *     "url": "http://localhost:3000/api/station",
 *     "headers": {"Content-Type": "application/json"
 *     "body": {
 *       "id": "station1",
 *       "gridCapacity": 400,
 *       "chargers": [
 *          { "id": "CP001", "maxPower": 300, "numConnectors": 2 }
 *       ]
 *     }
 *   },
 *   {
 *     "method": "POST",
 *     "url": "http://localhost:3000/api/sessions",
 *     "headers": {...}
 *     "body": {...}
 *   }
 * ]
 */
router.post("/execute", executeCommands);

export default router;
