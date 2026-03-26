import { Request, Response } from "express";
import { parseAndExecuteCommands } from "../services/commandService";

export const executeCommands = async (req: Request, res: Response) => {
  const filePath = req.body?.path;

  if (!filePath || typeof filePath !== "string") {
    return res.status(400).json({ error: "A valid 'path' field is required" });
  }

  try {
    const result = await parseAndExecuteCommands(filePath);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error });
  }
};
