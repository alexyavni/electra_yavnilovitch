"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeCommands = void 0;
const commandService_1 = require("../services/commandService");
const executeCommands = async (req, res) => {
    const filePath = req.body?.path;
    if (!filePath || typeof filePath !== "string") {
        return res.status(400).json({ error: "A valid 'path' field is required" });
    }
    try {
        const result = await (0, commandService_1.parseAndExecuteCommands)(filePath);
        res.status(200).json(result);
    }
    catch (error) {
        res.status(500).json({ error: error });
    }
};
exports.executeCommands = executeCommands;
