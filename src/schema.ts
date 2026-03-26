// schema.ts
import * as p from "drizzle-orm/pg-core";

export const DATABASE_URL = `postgres://2b1427668f9d432a3c686a2a81411a5c4fde7e002379f0926f7d10b7d6b9c035:sk_6CGm74n_-eHcYFYZH8a65@db.prisma.io:5432/postgres?sslmode=require`;

export const stations = p.pgTable("stations", {
  id: p.varchar().primaryKey(),
  gridCapacity: p.integer().notNull(),
  chargerMaxSum: p.integer().notNull(),
});

export const electricChargers = p.pgTable("electric_chargers", {
  id: p.varchar().primaryKey(),
  maxPower: p.integer().notNull(),
  numConnectors: p.integer().notNull(),
});

export const sessions = p.pgTable("sessions", {
  id: p.varchar().primaryKey(),
  chargerId: p.varchar().notNull(),
  connectorId: p.varchar().notNull(),
  vehicleMaxPower: p.integer().notNull(),
  allocatedPower: p.integer().notNull(),
});
