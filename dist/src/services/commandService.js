"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.outputStatusFile = exports.executeApiCalls = exports.parseAndExecuteCommands = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const BASE_URL = process.env.SERVER_URL || "http://localhost:3000";
const allowedHttpMethods = ["GET", "POST", "PUT", "DELETE"];
/**
 * Parses a JSON file and executes an array of API commands. Outputs a status file,
 *    containing the final state of the system after all commands have been executed.
 * @param filePath The path to the JSON file containing the API commands.
 * @returns A promise that resolves when the commands have been executed.
 */
const parseAndExecuteCommands = async (filePath) => {
    const resolved = path_1.default.resolve(filePath);
    let rawJson;
    try {
        rawJson = await promises_1.default.readFile(resolved, "utf8");
    }
    catch (error) {
        throw new Error(`Failed to read file: ${error}`);
    }
    // Prepare output file path
    const inputFileName = path_1.default.parse(filePath).name;
    const fileBaseDest = path_1.default.parse(filePath).dir;
    const outputFileName = `${inputFileName}_output.json`;
    // Parse and then execute API calls
    let apiCalls = [];
    try {
        const data = JSON.parse(rawJson);
        for (const jsonObj of data) {
            const apiCall = validateApiCall(jsonObj);
            apiCalls.push(apiCall);
        }
        await (0, exports.executeApiCalls)(apiCalls);
        // Write out the status of the station
        await (0, exports.outputStatusFile)(outputFileName, fileBaseDest);
        return Promise.resolve();
    }
    catch (error) {
        throw new Error(`Invalid JSON in file: ${filePath}`);
    }
};
exports.parseAndExecuteCommands = parseAndExecuteCommands;
/**
 * Validates and parses a JSON object into an API call
 * @param obj The JSON object to validate and parse
 * @returns ApiCall object
 */
function validateApiCall(obj) {
    if (typeof obj !== "object" || obj === null) {
        throw new Error("Each API call must be an object");
    }
    if (typeof obj.method !== "string") {
        throw new Error("API call missing 'method'");
    }
    const method = obj.method.toUpperCase();
    if (!allowedHttpMethods.includes(method)) {
        throw new Error(`Invalid HTTP method: ${obj.method}`);
    }
    if (typeof obj.url !== "string") {
        throw new Error("API call missing 'url'");
    }
    return {
        method: method,
        url: obj.url,
        headers: obj.headers ?? {},
        body: obj.body ?? undefined,
    };
}
/**
 * Executes a sequence of API calls
 * @param calls The array of API calls to execute.
 */
const executeApiCalls = async (calls) => {
    for (const call of calls) {
        try {
            await fetch(call.url, {
                method: call.method,
                headers: call.headers,
                body: JSON.stringify(call.body),
            });
            Promise.resolve();
        }
        catch (error) {
            console.error(`Error executing ${call.method} ${call.url}:`, error);
        }
    }
};
exports.executeApiCalls = executeApiCalls;
/**
 * Outputs the status of the station to a file.
 * This function writes the result of the GET /api/station request.
 *
 * @param outputFilename The name of the output file
 * @param outputDir The directory of the output file
 * @returns A promise that resolves when the output file has been written
 */
const outputStatusFile = async (outputFilename, outputDir) => {
    const url = `${BASE_URL}/api/station`;
    const res = await fetch(url, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });
    if (!res.ok) {
        throw new Error(`GET ${url} failed with status ${res.status}`);
    }
    const data = await res.json();
    const json = JSON.stringify(data, null, 2);
    const outputDest = path_1.default.join(outputDir, outputFilename);
    try {
        await promises_1.default.writeFile(outputDest, json);
        console.log(`Output written to ${outputDest}`);
        return Promise.resolve(`Executed commands successfully. Find output in ${outputDest}`);
    }
    catch (error) {
        throw new Error(`Failed to write output file: ${error}`);
    }
};
exports.outputStatusFile = outputStatusFile;
