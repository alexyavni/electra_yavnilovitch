"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const stationRoutes_1 = __importDefault(require("./routes/stationRoutes"));
const sessionRoutes_1 = __importDefault(require("./routes/sessionRoutes"));
const commandRoutes_1 = __importDefault(require("./routes/commandRoutes"));
// const result = await db.execute("select 1");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use(express_1.default.json());
app.get("/", (req, res) => {
    res.send("API is up and running! :-)");
});
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
app.use("/api", stationRoutes_1.default);
app.use("/api", sessionRoutes_1.default);
app.use("/api", commandRoutes_1.default);
