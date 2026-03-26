import express, { Application, Request, Response } from "express";
import stationRoutes from "./routes/stationRoutes";
import sessionRoutes from "./routes/sessionRoutes";
import commandRoutes from "./routes/commandRoutes";

// const result = await db.execute("select 1");

const app: Application = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("API is up and running! :-)");
});

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});

app.use("/api", stationRoutes);
app.use("/api", sessionRoutes);
app.use("/api", commandRoutes);
