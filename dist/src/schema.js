"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.sessions = exports.electricChargers = exports.stations = exports.DATABASE_URL = void 0;
// schema.ts
const p = __importStar(require("drizzle-orm/pg-core"));
exports.DATABASE_URL = `postgres://2b1427668f9d432a3c686a2a81411a5c4fde7e002379f0926f7d10b7d6b9c035:sk_6CGm74n_-eHcYFYZH8a65@db.prisma.io:5432/postgres?sslmode=require`;
exports.stations = p.pgTable("stations", {
    id: p.varchar().primaryKey(),
    gridCapacity: p.integer().notNull(),
    chargerMaxSum: p.integer().notNull(),
});
exports.electricChargers = p.pgTable("electric_chargers", {
    id: p.varchar().primaryKey(),
    maxPower: p.integer().notNull(),
    numConnectors: p.integer().notNull(),
});
exports.sessions = p.pgTable("sessions", {
    id: p.varchar().primaryKey(),
    chargerId: p.varchar().notNull(),
    connectorId: p.varchar().notNull(),
    vehicleMaxPower: p.integer().notNull(),
    allocatedPower: p.integer().notNull(),
});
