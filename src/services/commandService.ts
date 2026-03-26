import fs from "fs/promises";
import path from "path";

const BASE_URL = process.env.SERVER_URL || "http://localhost:3000";

export interface ApiCall {
  method: string; // "GET", "POST", "PUT", "DELETE"
  url: string; // Server URL
  headers?: Record<string, string>;
  body?: any;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
const allowedHttpMethods: HttpMethod[] = ["GET", "POST", "PUT", "DELETE"];

/**
 * Parses a JSON file and executes an array of API commands. Outputs a status file,
 *    containing the final state of the system after all commands have been executed.
 * @param filePath The path to the JSON file containing the API commands.
 * @returns A promise that resolves when the commands have been executed.
 */
export const parseAndExecuteCommands = async (
  filePath: string,
): Promise<void> => {
  const resolved = path.resolve(filePath);
  let rawJson: string;
  try {
    rawJson = await fs.readFile(resolved, "utf8");
  } catch (error) {
    throw new Error(`Failed to read file: ${error}`);
  }

  // Prepare output file path
  const inputFileName = path.parse(filePath).name;
  const fileBaseDest = path.parse(filePath).dir;
  const outputFileName = `${inputFileName}_output.json`;

  // Parse and then execute API calls
  let apiCalls: ApiCall[] = [];
  try {
    const data = JSON.parse(rawJson);
    for (const jsonObj of data) {
      const apiCall = validateApiCall(jsonObj);
      apiCalls.push(apiCall);
    }
    await executeApiCalls(apiCalls);

    // Write out the status of the station
    await outputStatusFile(outputFileName, fileBaseDest);
    return Promise.resolve();
  } catch (error) {
    throw new Error(`Invalid JSON in file: ${filePath}`);
  }
};

/**
 * Validates and parses a JSON object into an API call
 * @param obj The JSON object to validate and parse
 * @returns ApiCall object
 */
function validateApiCall(obj: any): ApiCall {
  if (typeof obj !== "object" || obj === null) {
    throw new Error("Each API call must be an object");
  }

  if (typeof obj.method !== "string") {
    throw new Error("API call missing 'method'");
  }

  const method = obj.method.toUpperCase();

  if (!allowedHttpMethods.includes(method as HttpMethod)) {
    throw new Error(`Invalid HTTP method: ${obj.method}`);
  }

  if (typeof obj.url !== "string") {
    throw new Error("API call missing 'url'");
  }

  return {
    method: method as HttpMethod,
    url: obj.url,
    headers: obj.headers ?? {},
    body: obj.body ?? undefined,
  };
}

/**
 * Executes a sequence of API calls
 * @param calls The array of API calls to execute.
 */
export const executeApiCalls = async (calls: ApiCall[]): Promise<void> => {
  for (const call of calls) {
    try {
      await fetch(call.url, {
        method: call.method,
        headers: call.headers,
        body: JSON.stringify(call.body),
      });
      Promise.resolve();
    } catch (error) {
      console.error(`Error executing ${call.method} ${call.url}:`, error);
    }
  }
};

/**
 * Outputs the status of the station to a file.
 * This function writes the result of the GET /api/station request.
 *
 * @param outputFilename The name of the output file
 * @param outputDir The directory of the output file
 * @returns A promise that resolves when the output file has been written
 */
export const outputStatusFile = async (
  outputFilename: string,
  outputDir: string,
) => {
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
  const outputDest = path.join(outputDir, outputFilename);
  try {
    await fs.writeFile(outputDest, json);
    console.log(`Output written to ${outputDest}`);
    return Promise.resolve(
      `Executed commands successfully. Find output in ${outputDest}`,
    );
  } catch (error) {
    throw new Error(`Failed to write output file: ${error}`);
  }
};
