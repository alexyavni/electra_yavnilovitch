"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const node_postgres_1 = require("drizzle-orm/node-postgres");
const schema_1 = require("./schema");
exports.db = (0, node_postgres_1.drizzle)(schema_1.DATABASE_URL);
