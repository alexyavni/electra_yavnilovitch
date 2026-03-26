// drizzle.config.ts
import { defineConfig } from "drizzle-kit";
import { DATABASE_URL } from "./src/schema";

export default defineConfig({
  out: "./drizzle",
  dialect: "postgresql",
  schema: "./src/schema.ts",
  dbCredentials: {
    url: DATABASE_URL,
    ssl: false,
  },
});
